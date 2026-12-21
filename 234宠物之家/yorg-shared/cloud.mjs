const titles = {'yorg-io': 'YORG.io', 'yorg-io-3': 'YORG.io 3'};
const format = 'yorg-files-v1';
const settings = new Set([
  'languageOverride', 'stat_max_day_reached', 'stat_max_base_level', 'skillTreeSummaryOpen',
  'lastPlayerName', 'stdPlayerName', 'soundsMuted', 'musicMuted', 'savegame_metadata',
  'autoStartOnNextPlay', 'lastGameMode', 'sandboxDiscordIntentShown', 'hasPlayedYet',
  'skipAdOnNextPlay', 'personalRecords'
]);
function savedKey(game, key) {
  if (game === 'yorg-io') return settings.has(key) || /^(?:savegame_(?:preview|blob)_|setting_|tip_shown_)[\w-]+$/.test(key);
  return key === 'progress.json' || /^(?:app_schema|app_settings|mods|user_profile|savegames|savegame-[\w-]+(?:\.[\w-]+)?)\.bin$/.test(key);
}

const statuses = {
  guest: '游客进度保存在此浏览器', checking: '正在读取存档…', empty: '账号云存档已就绪',
  synced: '已同步到账号', pending: '已存本机 · 等待同步', offline: '离线 · 使用本机进度',
  saving: '正在同步存档…', stale: '另一页面已更新存档，请重新进入',
  conflict: '云端有另一份进度，请重新进入选择'
};

function snapshot(game, files) {
  const keys = Object.keys(files).filter(key => savedKey(game, key)).sort();
  return {format, game, files: Object.fromEntries(keys.map(key => [key, files[key]]))};
}
function checked(game, value) {
  if (value === null) return snapshot(game, {});
  if (value?.format !== format || value.game !== game || !value.files ||
      typeof value.files !== 'object' || Array.isArray(value.files) ||
      Object.entries(value.files).some(([k,v]) => typeof v !== 'string' || !savedKey(game,k))) {
    throw Error('无法读取这份 ' + titles[game] + ' 存档，原记录已保留。');
  }
  return snapshot(game, value.files);
}

// Give the game its own synchronous string store. Its clear() never reaches
// the site's localStorage or another account. Unknown keys stay in memory.
function storageFor(files, changed) {
  const store = {
    get length() { return Object.keys(files).length; },
    key(index) { return Object.keys(files)[index] ?? null; },
    getItem(key) { return files[String(key)] ?? null; },
    setItem(key, value) {
      key = String(key);
      value = String(value);
      if (files[key] === value) return;
      files[key] = value;
      changed(key);
    },
    removeItem(key) {
      key = String(key);
      if (key in files) { delete files[key]; changed(key); }
    },
    clear() { for (const key of Object.keys(files)) store.removeItem(key); }
  };
  return new Proxy(files, {
    get: (target, key) => key in store ? store[key] : target[key],
    has: (target, key) => key in store || key in target,
    set(target, key, value) { store.setItem(key, value); return true; },
    deleteProperty(target, key) { store.removeItem(key); return true; }
  });
}

function chooseRecovery(title) {
  return new Promise(resolve => {
    const dialog = document.createElement('dialog');
    dialog.style.cssText = 'width:min(28rem,92vw);box-sizing:border-box;border-radius:12px;padding:20px;font:16px/1.6 system-ui';
    const prompt = document.createElement('p');
    prompt.textContent = title + ' 上次退出时还有一份未同步的进度，当前存档也已更新。请选择要继续的版本。';
    dialog.append(prompt);
    for (const [value, label] of [[false, '继续当前存档'], [true, '恢复上次退出的进度']]) {
      const button = document.createElement('game-key');
      button.type = 'button';
      button.style.cssText = 'margin:4px;padding:10px;font:inherit';
      button.textContent = label;
      button.onclick = () => { dialog.remove(); resolve(value); };
      dialog.append(button);
    }
    dialog.oncancel = e => e.preventDefault();
    document.body.append(dialog);
    if (dialog.showModal) dialog.showModal();
    else dialog.setAttribute('open', '');
  });
}

export async function prepareCloud(game, {onStatus = () => {}, checkpoint = () => {}} = {}) {
  if (!Object.hasOwn(titles, game)) throw Error('未知的游戏');
  const account = window.PetAccount, service = window.CreativeSave;
  if (!account || !service) throw Error('账号存档组件没有载入，请刷新重试。');
  await account.ready;
  account.assertOwner();
  service.titles[game] = titles[game];
  const owner = account.owner, key = 'pet234:' + game + ':checkpoint:' + owner;
  const hash = () => service.metadata(owner, game).hash || null;
  let journal, release, initial;
  if (navigator.locks) {
    await new Promise((resolve, reject) => {
      navigator.locks.request(key, {ifAvailable: true}, lock => {
        if (!lock) { reject(Error(titles[game] + ' 已在另一个标签页打开，请先关闭它。')); return; }
        return new Promise(done => { release = done; resolve(); });
      }).catch(reject);
    });
  }
  try {
    journal = await service.open(game);
    initial = checked(game, journal.read());
    const pending = localStorage.getItem(key);
    if (pending) {
      const recovery = JSON.parse(pending), local = checked(game, recovery.data);
      if (JSON.stringify(local) !== JSON.stringify(initial)) {
        const changed = recovery.baseHash !== hash();
        const keepLocal = !changed || await chooseRecovery(titles[game]);
        account.assertOwner();
        if (changed) localStorage.setItem(key + ':previous', JSON.stringify(keepLocal ? initial : local));
        if (keepLocal) { await journal.save(local); initial = local; }
      }
      if (localStorage.getItem(key) === pending) localStorage.removeItem(key);
    }
    account.assertOwner();
  } catch (error) { release?.(); throw error; }

  const files = Object.assign(Object.create(null), initial.files);
  let closed = false, last = JSON.stringify(initial), writing, debounce;
  function show(event) {
    if (event && event.detail.module !== game) return;
    const {state, message} = event?.detail || journal.status;
    onStatus(statuses[state] || message, state);
  }
  function report(error) {
    if (['conflict', 'stale'].includes(journal.status.state)) show();
    else onStatus(error.message || '暂时无法保存进度', 'error');
  }
  async function record() {
    clearTimeout(debounce);
    account.assertOwner();
    if (closed) return;
    if (journal.status.state === 'stale') throw Error(statuses.stale);
    const data = snapshot(game, files), raw = JSON.stringify(data);
    if (raw === last) return writing;
    last = raw;
    // Compression and IndexedDB commits may be interrupted by tab closure.
    // Without an exclusive lock, always ask before adopting a divergent copy.
    const pending = JSON.stringify({baseHash: release ? hash() : undefined, data});
    try { localStorage.setItem(key, pending); } catch { /* Larger saves still fit IndexedDB. */ }
    const save = writing = journal.save(data);
    try { await save; }
    finally {
      if (writing === save) {
        writing = null;
        if (JSON.stringify(journal.read()) !== raw) last = undefined;
        else if (localStorage.getItem(key) === pending) localStorage.removeItem(key);
      }
    }
  }
  const storage = storageFor(files, name => {
    if (closed || !savedKey(game, name)) return;
    // Coalesce writes of the slot metadata, preview and actual game file.
    clearTimeout(debounce);
    debounce = setTimeout(() => record().catch(report), 350);
  });
  async function flush(pause = false) {
    if (closed) return journal.status;
    account.assertOwner();
    const completion = checkpoint(!!pause);
    if (completion?.then) await completion;
    await record();
    return journal.flush();
  }
  const leave = () => { flush(true).catch(report); };
  const visibility = () => { if (document.hidden) leave(); };
  const timer = setInterval(() => { if (!document.hidden) flush().catch(report); }, 60000);
  window.addEventListener('creative-save-status', show);
  window.addEventListener('pagehide', leave);
  document.addEventListener('visibilitychange', visibility);
  show();
  return {
    playerName: account.profile?.nickname || account.session?.user.username || '玩家',
    storage, flush,
    async close() {
      if (closed) return journal.status;
      const status = await flush(true);
      closed = true;
      clearInterval(timer);
      clearTimeout(debounce);
      window.removeEventListener('creative-save-status', show);
      window.removeEventListener('pagehide', leave);
      document.removeEventListener('visibilitychange', visibility);
      release?.();
      return status;
    }
  };
}
