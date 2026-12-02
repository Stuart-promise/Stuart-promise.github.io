import {isSpireSavePath} from './spire-cloud.mjs';

const directories = ['preferences', 'betaPreferences', 'saves', 'runs'];
const heroes = ['IRONCLAD', 'THE_SILENT', 'DEFECT', 'WATCHER', 'DAILY'];
const histories = ['', '1_', '2_'].flatMap(slot => heroes.map(hero => 'runs/' + slot + hero));
const equalBytes = (a, b) => a?.length === b.length && a.every((value, index) => value === b[index]);

// Bind once to a fresh JS MEMFS before callMain. The root must match VitaFiles.DATA.
export function bindSpireFS(fs, cloud, {root = '/profile', onError = console.error} = {}) {
  if (!root.startsWith('/') || root.endsWith('/') || root.includes('//') ||
      root.split('/').some(part => part === '..' || part === '.'))
    throw Error('需要游戏存档的绝对目录');
  const list = () => {
    const result = new Map();
    for (const dir of [...directories.slice(0, 3), ...histories]) {
      const base = root + '/' + dir;
      if (!fs.analyzePath(base).exists) continue;
      for (const name of fs.readdir(base)) {
        const path = dir + '/' + name;
        if (!isSpireSavePath(path)) continue;
        const info = fs.lstat(root + '/' + path);
        if (fs.isFile(info.mode)) result.set(path, info);
      }
    }
    return result;
  };
  const initial = cloud.hydrate();
  for (const dir of directories) fs.mkdirTree(root + '/' + dir);
  fs.chdir(root);
  // A deleted save stays deleted even if a runtime ships a default profile.
  for (const path of list().keys()) if (!Object.hasOwn(initial, path)) fs.unlink(root + '/' + path);
  for (const [path, bytes] of Object.entries(initial)) {
    fs.mkdirTree(root + '/' + path.slice(0, path.lastIndexOf('/')));
    fs.writeFile(root + '/' + path, bytes);
  }

  let files = initial;
  let observed = list();
  let queued = false, closed = false;
  const touched = new Set();
  const wrappers = [];
  function normalize(path) {
    if (typeof path !== 'string') return '';
    const segments = (path.startsWith('/') ? path : fs.cwd() + '/' + path).split('/');
    const parts = [];
    for (const segment of segments) {
      if (segment === '..') parts.pop();
      else if (segment && segment !== '.') parts.push(segment);
    }
    const absolute = '/' + parts.join('/');
    return absolute.startsWith(root + '/') ? absolute.slice(root.length + 1) : '';
  }
  function dirty(path) {
    const relative = normalize(path);
    if (!relative) return;
    if (!isSpireSavePath(relative) && !directories.includes(relative) && !histories.includes(relative)) return;
    touched.add(relative);
    if (queued || closed) return;
    queued = true;
    // A synchronous backup/rename/write sequence is one checkpoint.
    queueMicrotask(() => {
      queued = false;
      if (!closed) capture().catch(onError);
    });
  }
  function wrap(method, after) {
    const original = fs[method];
    if (typeof original !== 'function') return;
    const wrapped = function (...args) {
      const result = original.apply(this, args);
      after(...args);
      return result;
    };
    fs[method] = wrapped;
    wrappers.push(() => { if (fs[method] === wrapped) fs[method] = original; });
  }
  wrap('close', stream => { if ((stream.flags & 3) !== 0) dirty(stream.path); });
  wrap('rename', (oldPath, newPath) => { dirty(oldPath); dirty(newPath); });
  wrap('unlink', dirty);
  wrap('rmdir', dirty);
  wrap('truncate', dirty);

  let latestCommit = Promise.resolve(), retryCommit = false, generation = 0;
  async function capture({force = false} = {}) {
    if (closed) return;
    const current = list();
    const next = {};
    let changed = retryCommit || current.size !== observed.size;
    for (const [path, info] of current) {
      const old = observed.get(path);
      const dir = path.slice(0, path.lastIndexOf('/'));
      if (force || touched.has(path) || touched.has(dir) || touched.has(path.split('/')[0]) ||
          !old || Number(info.mtime) !== Number(old.mtime) || info.size !== old.size || info.ino !== old.ino) {
        const bytes = fs.readFile(root + '/' + path);
        if (!equalBytes(files[path], bytes)) changed = true;
        next[path] = bytes;
      } else next[path] = files[path];
    }
    if (changed) {
      // Commit accepts a full immutable snapshot and serializes its local writes.
      // Re-scan after failed persistence, even when nothing else changes on disk.
      const attempt = ++generation;
      retryCommit = false;
      latestCommit = cloud.commit(next).catch(error => {
        if (generation === attempt) retryCommit = true;
        throw error;
      });
    }
    observed = current;
    files = next;
    touched.clear();
    await latestCommit;
  }
  // Some Emscripten builds inline filesystem calls. Poll metadata as a fallback.
  const poll = setInterval(() => capture().catch(onError), 4000);
  async function flush() {
    await capture({force: true});
    await cloud.flush();
  }
  function pagehide() { flush().catch(onError); }
  function visibility() { if (document.hidden) pagehide(); }
  window.addEventListener('pagehide', pagehide);
  document.addEventListener('visibilitychange', visibility);
  return {
    flush,
    async close() {
      if (closed) return;
      try { await flush(); }
      finally {
        closed = true;
        clearInterval(poll);
        for (const restore of wrappers.reverse()) restore();
        window.removeEventListener('pagehide', pagehide);
        document.removeEventListener('visibilitychange', visibility);
        await cloud.close();
      }
    }
  };
}
