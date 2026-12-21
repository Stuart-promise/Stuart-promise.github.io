const moduleName = 'luck-be-a-landlord';
const format = 'lbal-files-v1';
const directory = '/userfs/';
// Native Godot data only. Logs, mods and engine caches never enter cloud saves.
const names = new Set(['LBAL.save','LBAL-Settings.save','LBAL-Stats.save','LBAL-Stats.bak','LBAL-Sandbox-Data.save']);
const statuses = {
  guest: '游客进度保存在此浏览器', checking: '正在读取存档…', empty: '账号云存档已就绪',
  synced: '已同步到账号', pending: '已存本机 · 等待同步', offline: '离线 · 使用本机进度',
  saving: '正在同步存档…', stale: '另一页面已更新存档，请重新进入',
  conflict: '云端有另一份进度，请重新进入选择'
};

function checked(data) {
  if (data === null) return {format, files: {}};
  if (data?.format !== format || !data.files || typeof data.files !== 'object' || Array.isArray(data.files)) {
    throw Error('无法识别这份幸运房东存档，原记录已保留。');
  }
  const files = {};
  for (const name of Object.keys(data.files).sort()) {
    const content = data.files[name];
    if (!names.has(name) || typeof content !== 'string' || !content.trim()) {
      throw Error('幸运房东存档文件无效，原记录已保留。');
    }
    // Godot writes one node per line. Preserve the original bytes and key order.
    for (const line of content.trimEnd().split('\n')) {
      let node;
      try { node = JSON.parse(line); } catch {}
      if (!node || Array.isArray(node) || typeof node !== 'object') {
        throw Error('幸运房东存档内容不完整，原记录已保留。');
      }
    }
    files[name] = content;
  }
  return {format, files};
}

function list(fs) {
  return fs.readdir(directory).filter(name => names.has(name)).sort();
}

function chooseRecovery() {
  return new Promise(resolve => {
    const dialog = document.createElement('dialog');
    dialog.style.cssText = 'width:min(28rem,92vw);box-sizing:border-box;border-radius:12px;padding:20px;font:16px/1.6 system-ui';
    const prompt = document.createElement('p');
    prompt.textContent = '上次退出时还有一份未同步的进度。当前存档也已更新，请选择要继续的版本。';
    dialog.append(prompt);
    for (const [value, title] of [['current', '继续当前存档'], ['local', '恢复上次退出的进度']]) {
      const button = document.createElement('game-key');
      button.type = 'button';
      button.style.cssText = 'margin:4px;padding:10px;font:inherit';
      button.textContent = title;
      button.onclick = () => { dialog.remove(); resolve(value); };
      dialog.append(button);
    }
    dialog.oncancel = event => event.preventDefault();
    document.body.append(dialog);
    if (dialog.showModal) dialog.showModal();
    else dialog.setAttribute('open', '');
  });
}

export async function prepareLuckCloud({onStatus = () => {}} = {}) {
  const account = window.PetAccount, service = window.CreativeSave;
  if (!account || !service) throw Error('账号存档组件没有载入，请刷新重试。');
  await account.ready;
  account.assertOwner();
  service.titles[moduleName] = '幸运房东';
  const owner = account.owner, key = 'pet234:lbal:checkpoint:' + owner;
  const currentHash = () => service.metadata(owner, moduleName).hash || null;
  let journal, release, initial;
  if (navigator.locks) {
    await new Promise((resolve, reject) => {
      navigator.locks.request('pet234:lbal:active:' + owner, {ifAvailable: true}, lock => {
        if (!lock) { reject(Error('幸运房东已在另一个标签页打开，请先关闭它。')); return; }
        return new Promise(done => { release = done; resolve(); });
      }).catch(reject);
    });
  }
  try {
    journal = await service.open(moduleName);
    initial = checked(journal.read());
    const pending = localStorage.getItem(key);
    if (pending) {
      const recovery = JSON.parse(pending), local = checked(recovery.data);
      if (JSON.stringify(local) !== JSON.stringify(initial)) {
        const different = recovery.baseHash !== currentHash();
        const keepLocal = !different || await chooseRecovery() === 'local';
        account.assertOwner();
        if (different) localStorage.setItem(key + ':previous', JSON.stringify(keepLocal ? initial : local));
        if (keepLocal) { await journal.save(local); initial = local; }
      }
      if (localStorage.getItem(key) === pending) localStorage.removeItem(key);
    }
    account.assertOwner();
  } catch (err) { release?.(); throw err; }

  let fs, saveGame, timer, started = false, closed = false, queued = false;
  let last = JSON.stringify(initial), writing = Promise.resolve(), sequence = 0;
  const undo = [];
  function updateStatus(event) {
    if (event && event.detail.module !== moduleName) return;
    const {state, message} = event?.detail || journal.status;
    onStatus(statuses[state] || message, state);
  }
  function report(error) {
    if (['conflict', 'stale'].includes(journal.status.state)) updateStatus();
    else onStatus(error.message || '暂时无法保存进度', 'error');
  }
  function record() {
    account.assertOwner();
    if (!fs || closed) return writing;
    if (journal.status.state === 'stale') throw Error(statuses.stale);
    const files = {};
    for (const name of list(fs)) files[name] = fs.readFile(directory + name,{encoding:'utf8'});
    const data = {format, files}, raw = JSON.stringify(data);
    if (raw === last) return writing;
    checked(data);
    const revision = ++sequence;
    last = raw;
    // Page exit can interrupt asynchronous compression. Stage the complete native
    // file set synchronously, then retire it when the account journal has a copy.
    // Without an exclusive tab lock the user must confirm a changed recovery
    // record: another page may have advanced the shared metadata concurrently.
    const pending = JSON.stringify({baseHash: release ? currentHash() : undefined, data});
    try { localStorage.setItem(key, pending); } catch { /* IndexedDB can hold larger saves. */ }
    function acknowledge() {
      account.assertOwner();
      if (sequence === revision && localStorage.getItem(key) === pending) localStorage.removeItem(key);
    }
    writing = journal.save(data).then(acknowledge, error => {
      if (JSON.stringify(journal.read()) === raw) acknowledge();
      else if (sequence === revision) last = undefined;
      throw error;
    });
    return writing;
  }
  function nativeFile(path) {
    return typeof path === 'string' && path.startsWith(directory) && names.has(path.slice(directory.length));
  }
  function hook(method, relevant) {
    const original = fs[method];
    const wrapped = function(...args) {
      const changed = relevant(...args);
      const result = original.apply(this, args);
      // A spin can update stats, the stats backup and the run in the same frame.
      if (changed && !queued && !closed) {
        queued = true;
        queueMicrotask(() => {
          if (!queued || closed) return;
          queued = false;
          try { record().catch(report); } catch (err) { report(err); }
        });
      }
      return result;
    };
    fs[method] = wrapped;
    undo.push(() => { if (fs[method] === wrapped) fs[method] = original; });
  }
  function attachFS(memory, checkpoint = pause => window.luckCheckpoint?.(pause)) {
    account.assertOwner();
    if (closed || fs) throw Error('请重新进入游戏以恢复存档。');
    memory.mkdirTree(directory);
    for (const name of list(memory)) memory.unlink(directory + name);
    for (const [name, value] of Object.entries(initial.files)) memory.writeFile(directory + name, value);
    fs = memory;
    saveGame = checkpoint;
    hook('close', stream => (stream.flags & 3) !== 0 && nativeFile(stream.path));
    hook('rename', (from, to) => nativeFile(from) || nativeFile(to));
    hook('unlink', nativeFile);
  }
  async function flush(pause = false) {
    if (closed) return journal.status;
    account.assertOwner();
    if (started && pause) saveGame?.(true);
    queued = false;
    await record();
    return journal.flush();
  }
  const leave = () => { flush(true).catch(report); };
  const visibility = () => { if (document.hidden) leave(); };
  function start() {
    if (started || closed) return;
    started = true;
    timer = setInterval(() => { if (!document.hidden) flush().catch(report); }, 30000);
  }
  window.addEventListener('creative-save-status', updateStatus);
  window.addEventListener('pagehide', leave);
  document.addEventListener('visibilitychange', visibility);
  updateStatus();
  return {
    playerName: account.profile?.nickname || account.session?.user.username || '玩家',
    attachFS, start, flush,
    async close() {
      if (closed) return journal.status;
      const status = await flush(true);
      closed = true;
      clearInterval(timer);
      for (const detach of undo) detach();
      window.removeEventListener('creative-save-status', updateStatus);
      window.removeEventListener('pagehide', leave);
      document.removeEventListener('visibilitychange', visibility);
      release?.();
      return status;
    }
  };
}
