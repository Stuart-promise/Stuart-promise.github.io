const moduleName = 'brotato';
const format = 'brotato-files-v1';
const directory = '/userfs/user';
const names = ['settings.json', ...[0, 1, 2].flatMap(slot => ['save', 'run'].map(kind => kind + '_v3_' + slot + '.json'))];
const knownName = new Set(names);
const statuses = {
  guest: '游客进度保存在此浏览器', empty: '账号云存档已就绪', synced: '账号云存档已同步',
  pending: '已存本机 · 等待同步', offline: '离线游玩 · 进度保存在本机', saving: '正在同步存档…',
  checking: '正在读取存档…', conflict: '存档有不同版本 · 请重新进入选择', stale: '另一个页面已更新存档，请重新进入'
};

function checked(document) {
  if (document === null) return {format, files: {}};
  const files = document?.files;
  if (document?.format !== format || !files || typeof files !== 'object' || Array.isArray(files)) {
    throw Error('无法识别这份土豆兄弟存档，原记录已保留。');
  }
  // Only the game's seven JSON files may reach its filesystem. Order files consistently across devices.
  for (const [name, value] of Object.entries(files)) {
    if (!knownName.has(name) || typeof value !== 'string') throw Error('存档包含无效的游戏文件。');
    const contents = JSON.parse(value);
    if (!contents || typeof contents !== 'object' || Array.isArray(contents)) throw Error('游戏存档文件无效。');
  }
  return {format, files: Object.fromEntries(names.filter(name => Object.hasOwn(files, name)).map(name => [name, files[name]]))};
}

function chooseRecovery() {
  return new Promise(resolve => {
    const dialog = document.createElement('dialog');
    const prompt = document.createElement('p');
    prompt.textContent = '上次退出时的本机记录与当前存档不同。请选择这次要继续的版本。';
    dialog.append(prompt);
    function choose(value) { dialog.close(); dialog.remove(); resolve(value); }
    for (const [value, label] of [['current', '继续当前存档'], ['local', '恢复上次退出时的进度']]) {
      const button = document.createElement('game-key');
      button.textContent = label;
      button.onclick = () => choose(value);
      dialog.append(button);
    }
    dialog.oncancel = event => {event.preventDefault(); choose(null);};
    document.body.append(dialog);
    dialog.showModal();
  });
}

export async function prepareBrotatoCloud({account = window.PetAccount, service = window.CreativeSave,
    onStatus = () => {}, onRecovery = chooseRecovery} = {}) {
  if (!account || !service) throw Error('账号存档组件没有载入，请刷新游戏页面。');
  await account.ready;
  account.assertOwner();
  const owner = account.owner;
  const key = 'pet234:brotato:checkpoint:' + owner;
  let release, fileSystem, timer, lastSnapshot, writes = Promise.resolve(), nextWrite = 0, closed = false;
  const undoHooks = [];
  if (navigator.locks) {
    await new Promise((resolve, reject) => {
      navigator.locks.request('pet234:brotato:active:' + owner, {ifAvailable: true}, lock => {
        if (!lock) { reject(Error('此账号已在另一个标签页打开土豆兄弟。')); return; }
        return new Promise(done => {release = done; resolve();});
      }).catch(reject);
    });
  }
  let journal, initial;
  const active = () => { if (closed) throw Error('此存档已关闭'); account.assertOwner(); };
  const metadata = () => service.metadata(owner, moduleName);
  function updateStatus(event) {
    if (event?.detail?.module && event.detail.module !== moduleName) return;
    const state = event?.detail || journal?.status;
    if (state) onStatus(statuses[state.state] || state.message);
  }
  try {
    journal = await service.open(moduleName);
    initial = checked(journal.read());
    const pending = localStorage.getItem(key);
    if (pending) {
      const recovery = JSON.parse(pending);
      const local = checked(recovery.data);
      if (JSON.stringify(local) !== JSON.stringify(initial)) {
        const current = metadata();
        const choice = (current.hash || null) === recovery.baseHash ? 'local' : await onRecovery();
        active();
        if (!choice) throw Error('已取消选择存档。');
        if (choice === 'local') {
          if ((current.hash || null) !== recovery.baseHash) localStorage.setItem(key + ':previous', JSON.stringify(initial));
          await journal.save(local);
          initial = local;
        } else {
          localStorage.setItem(key + ':previous', JSON.stringify(local));
        }
      }
      localStorage.removeItem(key);
    }
    active();
    lastSnapshot = JSON.stringify(initial);
    updateStatus();
  } catch (error) { release?.(); throw error; }

  function capture() {
    const files = {};
    const present = new Set(fileSystem.readdir(directory));
    for (const name of names) {
      if (present.has(name)) files[name] = fileSystem.readFile(directory + '/' + name, {encoding: 'utf8'});
    }
    return checked({format, files});
  }
  // The native engine commits a whole file before closing it. Stage completed checkpoints
  // synchronously, then compress them into the per-owner IndexedDB journal for upload.
  function record() {
    active();
    if (!fileSystem) return writes;
    const snapshot = capture();
    const raw = JSON.stringify(snapshot);
    if (raw === lastSnapshot) return writes;
    lastSnapshot = raw;
    const serial = ++nextWrite;
    const pending = JSON.stringify({baseHash: metadata().hash || null, data: snapshot});
    try { localStorage.setItem(key, pending); } catch { /* IndexedDB is the primary save store. */ }
    function clearCheckpoint() {
      active();
      if (serial === nextWrite && localStorage.getItem(key) === pending) localStorage.removeItem(key);
    }
    const completed = journal.save(snapshot).then(clearCheckpoint).catch(error => {
      // A cloud conflict happens after the local journal has acknowledged the
      // save. Its own conflict dialog can now recover both versions on reopen.
      if (JSON.stringify(journal.read()) === raw) clearCheckpoint();
      else if (serial === nextWrite) lastSnapshot = undefined;
      throw error;
    });
    writes = completed.catch(() => {});
    return completed;
  }
  function notifyFailure(error) { onStatus(error.message || '暂时无法保存游戏记录'); }
  function saveSoon() {
    if (closed || timer !== undefined) return;
    timer = setTimeout(() => { timer = undefined; try { record().catch(notifyFailure); } catch (error) { notifyFailure(error); } }, 0);
  }
  function nativeFile(path) {
    return typeof path === 'string' && path.startsWith(directory + '/') && knownName.has(path.slice(directory.length + 1));
  }
  function hook(name, changed) {
    const original = fileSystem[name];
    if (typeof original !== 'function') return;
    const wrapped = function(...args) {
      const relevant = changed(...args);
      const result = original.apply(this, args);
      if (relevant) saveSoon();
      return result;
    };
    fileSystem[name] = wrapped;
    undoHooks.push(() => { if (fileSystem[name] === wrapped) fileSystem[name] = original; });
  }
  function attachFS(fs) {
    active();
    if (fileSystem) throw Error('游戏存档已经就绪');
    fs.mkdirTree(directory);
    // The engine uses MEMFS here. Remove only known native saves before restoring
    // the signed-in owner's journal, even if the engine supplied a preloaded FS.
    const present = new Set(fs.readdir(directory));
    for (const name of names) {
      if (Object.hasOwn(initial.files, name)) fs.writeFile(directory + '/' + name, initial.files[name]);
      else if (present.has(name)) fs.unlink(directory + '/' + name);
    }
    fileSystem = fs;
    hook('close', stream => (stream.flags & 3) !== 0 && nativeFile(stream.path));
    hook('rename', (from, to) => nativeFile(from) || nativeFile(to));
    hook('unlink', nativeFile);
  }
  async function flush() {
    if (closed) return;
    clearTimeout(timer);
    timer = undefined;
    await record();
    updateStatus({detail: await journal.flush()});
  }
  const safeFlush = () => flush().catch(notifyFailure);
  const hidden = () => { if (document.hidden) safeFlush(); };
  const periodic = setInterval(() => { if (fileSystem && !document.hidden) safeFlush(); }, 15000);
  window.addEventListener('creative-save-status', updateStatus);
  window.addEventListener('pagehide', safeFlush);
  document.addEventListener('visibilitychange', hidden);
  return {attachFS, flush,
    async close() {
      if (closed) return;
      try { await flush(); }
      finally {
        closed = true;
        clearTimeout(timer); clearInterval(periodic);
        for (const undo of undoHooks) undo();
        window.removeEventListener('creative-save-status', updateStatus);
        window.removeEventListener('pagehide', safeFlush);
        document.removeEventListener('visibilitychange', hidden);
        release?.();
      }
    }
  };
}

