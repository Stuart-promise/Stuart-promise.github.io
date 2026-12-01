const names = Object.freeze(['save0.txt', 'save1.txt', 'save2.txt', 'save3.txt', 'prefs.txt']);
const format = 'parabox-original-v1';
const endpoint = '/v1/data/patricks-parabox';
const budget = 2 * 1024 * 1024 - 256;
const empty = () => ({format, files: {}});
const plain = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const same = (a, b) => names.every(name => a.files[name] === b.files[name]);

function encode(bytes) {
  let text = '';
  for (let i = 0; i < bytes.length; i += 8192) {
    text += String.fromCharCode(...bytes.subarray(i, i + 8192));
  }
  return btoa(text);
}

function decode(text) {
  return Uint8Array.from(atob(text), c => c.charCodeAt(0));
}

function checkBytes(name, bytes) {
  const header = new TextDecoder().decode(bytes.subarray(0, 48)).split(/[\r\n]/, 1)[0];
  const accepted = name === 'prefs.txt' ? /^version (9|10|11)$/ : /^version [456]$/;
  if (!accepted.test(header)) throw Error('游戏文件版本无法识别：' + name);
}

// Omitted keys represent deleted files, including the case in which all slots were erased.
export function validateSnapshot(value) {
  if (!plain(value) || value.format !== format || !plain(value.files) ||
      Object.keys(value).some(key => key !== 'format' && key !== 'files')) throw Error('存档格式无效');
  const result = empty();
  let length = 0;
  for (const [name, base64] of Object.entries(value.files)) {
    if (!names.includes(name) || typeof base64 !== 'string') throw Error('存档包含无法识别的文件');
    length += base64.length;
    if (length > budget || !base64.length || base64.length % 4) throw Error('存档大小或编码无效');
    const bytes = decode(base64);
    if (encode(bytes) !== base64) throw Error('存档编码无效');
    checkBytes(name, bytes);
    result.files[name] = base64;
  }
  return result;
}

export function capture(fs, root) {
  const data = empty();
  for (const name of names) {
    const path = root + '/' + name;
    if (fs.analyzePath(path).exists) data.files[name] = encode(fs.readFile(path));
  }
  return validateSnapshot(data);
}

export function restore(fs, root, data) {
  const files = validateSnapshot(data).files;
  if (!fs.analyzePath(root).exists) fs.mkdir(root);
  const changes = [];
  try {
    for (const name of names) {
      const path = root + '/' + name;
      const before = fs.analyzePath(path).exists ? fs.readFile(path).slice() : null;
      if (before === null && !(name in files)) continue;
      changes.push({path, before});
      if (name in files) fs.writeFile(path, decode(files[name]));
      else fs.unlink(path);
    }
  } catch (error) {
    for (const {path, before} of changes.reverse()) {
      if (before) fs.writeFile(path, before);
      else if (fs.analyzePath(path).exists) fs.unlink(path);
    }
    throw error;
  }
}

function remoteDocument(doc) {
  if (!plain(doc) || !Number.isSafeInteger(doc.version) || doc.version < 0) throw Error('云端存档响应无效');
  const data = doc.version ? validateSnapshot(doc.data) : empty();
  return {version: doc.version, data};
}

function offline(error) {
  return !error.identityChanged && (!error.status || error.status >= 500 || error.status === 429);
}

export function createSession({account, storage, onStatus = () => {}, chooseConflict}) {
  const journal = 'pet234:parabox:v1:' + account.owner;
  let original;
  let state;
  let ready = false;
  let conflict = false;
  let inFlight;
  function unchanged() {
    account.assertOwner();
    if (storage.getItem(journal) !== original) throw Error('此账号的本机存档已被另一页面更新，请重新打开游戏');
  }
  function persist(next) {
    unchanged();
    const raw = JSON.stringify(next);
    storage.setItem(journal, raw);
    original = raw;
    state = next;
  }
  function load() {
    account.assertOwner();
    original = storage.getItem(journal);
    if (original === null) return {version: 0, dirty: false, data: empty()};
    const saved = JSON.parse(original);
    if (!plain(saved) || !Number.isSafeInteger(saved.version) || saved.version < 0 ||
        typeof saved.dirty !== 'boolean') throw Error('本机存档记录无效');
    return {...saved, data: validateSnapshot(saved.data)};
  }
  async function prepare() {
    if (ready) return;
    await account.ready;
    state = load();
    if (account.session) {
      let doc;
      try { doc = await account.request(endpoint); }
      catch (error) {
        unchanged();
        if (!offline(error)) throw error;
        onStatus('离线游玩 · 进度保存在本机');
      }
      if (doc !== undefined) {
        const remote = remoteDocument(doc);
        if (state.dirty && !same(state.data, remote.data) && remote.version !== state.version) {
          if (!chooseConflict) throw Error('本机和云端均有新进度，请选择要使用的存档');
          const choice = await chooseConflict({local: structuredClone(state.data), remote: structuredClone(remote.data)});
          if (choice !== 'local' && choice !== 'cloud') throw Error('已取消存档选择');
          unchanged();
          storage.setItem(journal + ':before-conflict', JSON.stringify(choice === 'local' ? remote.data : state.data));
          persist({version: remote.version, dirty: choice === 'local', data: choice === 'local' ? state.data : remote.data});
        } else if (!state.dirty || same(state.data, remote.data)) {
          persist({...remote, dirty: false});
        }
        onStatus(state.dirty ? '本机进度等待上传' : '账号存档已就绪');
      }
    } else onStatus('游客 · 进度保存在本机');
    unchanged();
    ready = true;
  }
  function snapshot() {
    if (!ready) throw Error('游戏存档尚未准备完成');
    unchanged();
    return structuredClone(state.data);
  }
  function record(value) {
    if (!ready) throw Error('游戏存档尚未准备完成');
    unchanged();
    const data = validateSnapshot(value);
    if (same(state.data, data)) return;
    persist({...state, data, dirty: !!account.session});
    if (!conflict) onStatus(account.session ? '已存本机 · 等待上传' : '游客进度已存本机');
  }
  function flush() {
    if (inFlight) return inFlight;
    inFlight = (async () => {
      if (!ready) throw Error('游戏存档尚未准备完成');
      unchanged();
      while (account.session && !conflict && state.dirty) {
        const sent = state;
        let doc;
        try {
          doc = await account.request(endpoint, {method: 'PUT',
            body: JSON.stringify({baseVersion: sent.version, data: sent.data})});
        } catch (error) {
          unchanged();
          if (error.status === 409) {
            conflict = true;
            onStatus('云端也有新进度 · 本机进度已保留，重新打开游戏可选择版本');
            return;
          }
          if (!offline(error)) throw error;
          onStatus('云同步暂未完成 · 进度已存本机');
          return;
        }
        const remote = remoteDocument(doc);
        if (!same(remote.data, sent.data) || remote.version < sent.version) throw Error('服务器未确认这份存档');
        persist({...state, version: remote.version, dirty: !same(state.data, sent.data)});
        if (!state.dirty) onStatus('账号存档已同步');
      }
    })().finally(() => { inFlight = undefined; });
    return inFlight;
  }
  return {prepare, snapshot, record, flush};
}
