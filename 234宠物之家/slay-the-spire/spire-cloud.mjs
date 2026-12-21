const endpoint = '/v1/data/slay-the-spire';
const format = 'spire-files-v1';
const maximum = 16 * 1024 * 1024;
const slot = '(?:[12]_)?';
const hero = '(?:IRONCLAD|THE_SILENT|DEFECT|WATCHER)';
const pref = 'STS(?:Achievements|BetaCardPreference|Daily|Data(?:Vagabond|TheSilent|Defect|Watcher)' +
  '|GameplaySettings|InputSettings(?:_Controller)?|Player|SaveSlots|Seen(?:Bosses|Cards|Relics)' +
  '|Sound|Tips|UnlockProgress|Unlocks)';
const paths = new RegExp('^(?:(?:preferences|betaPreferences)/' + slot + pref + '(?:\\.backUp)?' +
  '|saves/' + slot + hero + '\\.autosave(?:BETA)?(?:\\.backUp)?' +
  '|runs/' + slot + '(?:' + hero + '|DAILY)/[0-9]{1,19}\\.run)(?![\\s\\S])');
export const isSpireSavePath = path => typeof path === 'string' && paths.test(path);
const blank = () => ({format, files: {}});
const plain = obj => obj !== null && typeof obj === 'object' && !Array.isArray(obj);
const same = (a, b) => Object.keys(a.files).length === Object.keys(b.files).length &&
  Object.keys(a.files).every(path => a.files[path] === b.files[path]);

function encode(bytes) {
  let raw = '';
  for (let i = 0; i < bytes.length; i += 8192) raw += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(raw);
}
const decode = value => Uint8Array.from(atob(value), c => c.charCodeAt(0));

function checked(data, cloudLimit = true) {
  if (!plain(data) || data.format !== format || !plain(data.files) || Object.keys(data).length !== 2)
    throw Error('杀戮尖塔存档格式无效');
  if (cloudLimit && JSON.stringify(data).length > maximum) throw Error('存档超出云端大小限制');
  for (const [path, value] of Object.entries(data.files)) {
    if (!isSpireSavePath(path) || typeof value !== 'string' || encode(decode(value)) !== value)
      throw Error('杀戮尖塔存档包含无效的文件或编码');
  }
  return data;
}

function pack(files) {
  if (!plain(files)) throw Error('需要完整的存档文件列表');
  const data = blank();
  for (const [path, bytes] of Object.entries(files)) {
    if (!isSpireSavePath(path) || !(bytes instanceof Uint8Array)) throw Error('无效的存档文件：' + path);
    data.files[path] = encode(bytes);
  }
  return data;
}
function unpack(data) {
  return Object.fromEntries(Object.entries(data.files).map(([path, value]) => [path, decode(value)]));
}
function parseRemote(doc) {
  if (!plain(doc) || !Number.isSafeInteger(doc.version) || doc.version < 0) throw Error('云存档版本无效');
  return {version: doc.version, data: doc.version ? checked(doc.data) : blank()};
}
function transient(error) {
  return !error.identityChanged && (!error.status || error.status === 429 || error.status >= 500);
}

async function openJournal(owner) {
  const db = await new Promise((resolve, reject) => {
    const req = indexedDB.open('pet234-slay-the-spire', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('journals');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  function load(key = owner) {
    return new Promise((resolve, reject) => {
      const req = db.transaction('journals').objectStore('journals').get(key);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  function save(expected, state, backup) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction('journals', 'readwrite');
      const store = tx.objectStore('journals');
      const req = store.get(owner);
      let error;
      req.onsuccess = () => {
        if ((req.result?.revision ?? 0) !== expected) {
          error = Error('另一个页面已更新此账号的存档，请重新打开游戏');
          tx.abort();
          return;
        }
        store.put(state, owner);
        if (backup) store.put(backup, owner + ':conflict-backup');
      };
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(error || tx.error || Error('本机存档写入中断'));
    });
  }
  return {load, save, close: () => db.close()};
}

function defaultChoice({local, cloud}) {
  return new Promise(resolve => {
    const dialog = document.createElement('dialog');
    const text = document.createElement('p');
    text.textContent = '本机和云端都有新进度。请选择要继续玩的版本，另一份会备份到本机。';
    dialog.append(text);
    const finish = value => { dialog.close(); dialog.remove(); resolve(value); };
    for (const [choice, label, data] of [['local', '本机', local], ['cloud', '云端', cloud]]) {
      const paths = Object.keys(data.files);
      const button = document.createElement('game-key');
      button.textContent = label + '（' + paths.filter(path => /^saves\/.+\.autosave(?:BETA)?$/.test(path)).length +
        ' 局可继续，' + paths.filter(path => path.endsWith('.run')).length + ' 条历史）';
      button.onclick = () => finish(choice);
      dialog.append(button);
    }
    dialog.oncancel = event => { event.preventDefault(); finish(null); };
    document.body.append(dialog);
    dialog.showModal();
  });
}

// Start the VM in an empty per-session directory, restore hydrate(), then call
// commit() after a completed game save or deletion. Snapshot omissions are deletions.
export async function prepareSpireCloud({account = window.PetAccount,
    onStatus = message => account.notify(message), onConflict = defaultChoice} = {}) {
  if (!account) throw Error('请先加载网站账号服务');
  await account.ready;
  account.assertOwner();
  const owner = account.owner;
  const signedIn = Boolean(account.session);
  let release;
  if (navigator.locks) {
    await new Promise((resolve, reject) => {
      navigator.locks.request('pet234:spire:' + owner, {ifAvailable: true}, lock => {
        if (!lock) { reject(Error('此账号已在另一个页面游玩杀戮尖塔')); return; }
        return new Promise(done => { release = done; resolve(); });
      }).catch(reject);
    });
  }
  let journal, state, closed = false, conflict = false, pending, timer;
  let localWrites = Promise.resolve();
  function enqueue(action) {
    const result = localWrites.then(action);
    localWrites = result.catch(() => {});
    return result;
  }
  function active() {
    if (closed) throw Error('杀戮尖塔存档已关闭');
    account.assertOwner();
  }
  async function persist(next, backup) {
    active();
    const nextState = {...next, revision: state.revision + 1};
    await journal.save(state.revision, nextState, backup);
    state = nextState;
  }
  try {
    journal = await openJournal(owner);
    state = await journal.load() || {data: blank(), version: 0, dirty: false, revision: 0};
    checked(state.data, false);
    if (signedIn) {
      let doc;
      try { doc = await account.request(endpoint, {timeoutMs: 8000}); }
      catch (error) {
        active();
        if (!transient(error)) throw error;
        onStatus('暂时离线 · 本机进度可继续游玩');
      }
      if (doc !== undefined) {
        active();
        const remote = parseRemote(doc);
        if (state.dirty && state.version !== remote.version && !same(state.data, remote.data)) {
          const choice = await onConflict({local: structuredClone(state.data), cloud: structuredClone(remote.data)});
          if (!['local', 'cloud'].includes(choice)) throw Error('已取消选择存档');
          const local = choice === 'local';
          await persist({version: remote.version, data: local ? state.data : remote.data, dirty: local},
            local ? remote.data : state.data);
        } else if (!state.dirty || same(state.data, remote.data)) {
          if (state.dirty || state.version !== remote.version || !same(state.data, remote.data))
            await persist({...remote, dirty: false});
        }
        onStatus(state.dirty ? '本机进度等待同步' : '账号存档已就绪');
      }
    } else onStatus('游客进度保存在本机');
    active();
  } catch (error) {
    journal?.close(); release?.(); throw error;
  }
  function hydrate() {
    active();
    return unpack(state.data);
  }
  function commit(files) {
    active();
    const data = pack(files);
    return enqueue(async () => {
      active();
      if (same(state.data, data)) return;
      await persist({...state, data, dirty: signedIn});
      if (!conflict) onStatus(signedIn ? '已存本机 · 等待同步' : '游客进度已存本机');
      clearTimeout(timer);
      if (signedIn) timer = setTimeout(triggerFlush, 800);
    });
  }
  function flush() {
    if (pending) return pending;
    pending = (async () => {
      await localWrites;
      active();
      while (signedIn && state.dirty && !conflict) {
        const sent = state;
        let response;
        try {
          response = await account.request(endpoint, {method: 'PUT', body: JSON.stringify({
            baseVersion: sent.version, data: sent.data
          })});
        } catch (error) {
          active();
          if (error.status === 409) {
            conflict = true;
            onStatus('另一台设备已有新进度 · 请重新打开游戏选择存档，本机进度已保留');
            return;
          }
          if (!transient(error)) throw error;
          onStatus('进度已存本机 · 联网后重试');
          return;
        }
        const remote = parseRemote(response);
        if (remote.version < sent.version || !same(remote.data, sent.data)) throw Error('云端未确认本次存档');
        await enqueue(() => persist({...state, version: remote.version, dirty: !same(state.data, sent.data)}));
        if (!state.dirty) onStatus('账号存档已同步');
      }
    })().finally(() => { pending = undefined; });
    return pending;
  }
  function triggerFlush() { if (!closed) flush().catch(error => onStatus(error.message)); }
  function visibility() { if (document.hidden) triggerFlush(); }
  const retry = setInterval(triggerFlush, 30000);
  window.addEventListener('online', triggerFlush);
  window.addEventListener('pagehide', triggerFlush);
  document.addEventListener('visibilitychange', visibility);
  if (state.dirty) timer = setTimeout(triggerFlush, 0);
  return {
    hydrate, commit, flush,
    async conflictBackup() {
      active();
      const backup = await journal.load(owner + ':conflict-backup');
      return backup ? unpack(checked(backup, false)) : null;
    },
    async close() {
      if (closed) return;
      try { await flush(); }
      finally {
        closed = true; clearTimeout(timer); clearInterval(retry);
        window.removeEventListener('online', triggerFlush);
        window.removeEventListener('pagehide', triggerFlush);
        document.removeEventListener('visibilitychange', visibility);
        journal.close(); release?.();
      }
    }
  };
}
