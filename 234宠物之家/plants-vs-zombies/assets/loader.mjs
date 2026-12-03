import manifest from './manifest.mjs';

const base = new URL('./', import.meta.url);
const cacheName = 'pet234-pvz-chunks-' + base.pathname;
const sum = (list, index) => list.reduce((n, part) => n + part[index], 0);
export const initialBytes = sum(manifest.wasm, 1) + sum(manifest.early, 1);
export const backgroundBytes = sum(manifest.late, 1);

async function valid(bytes, hash, size) {
  if (bytes.length !== size) return false;
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), x => x.toString(16).padStart(2, '0')).join('') === hash;
}

async function request(url, size, background, retry) {
  const control = new AbortController();
  let timer;
  const activity = () => {
    clearTimeout(timer);
    timer = setTimeout(() => control.abort(), 45000);
  };
  activity();
  try {
    const response = await fetch(url, {
      signal: control.signal, credentials: 'omit', priority: background ? 'low' : 'high',
      cache: retry ? 'reload' : 'default',
    });
    if (!response.ok) throw Error('HTTP ' + response.status);
    if (!response.body) return new Uint8Array(await response.arrayBuffer());
    const buffer = new Uint8Array(size);
    const reader = response.body.getReader();
    let offset = 0;
    for (;;) {
      const {done, value} = await reader.read();
      if (done) break;
      buffer.set(value, offset);
      offset += value.length;
      activity();
    }
    return buffer.subarray(0, offset);
  } finally {
    clearTimeout(timer);
    control.abort();
  }
}

async function inflate(bytes, size) {
  let result;
  if (globalThis.DecompressionStream) {
    const stream = new Response(bytes).body.pipeThrough(new DecompressionStream('gzip'));
    result = new Uint8Array(await new Response(stream).arrayBuffer());
  } else {
    await import('../../creative-codec/fflate-0.8.2.js');
    result = globalThis.fflate.gunzipSync(bytes);
  }
  if (result.length !== size) throw Error('游戏资源长度不匹配。');
  return result;
}

async function parallel(list, count, visit) {
  let next = 0, error;
  async function worker() {
    while (!error && next < list.length) {
      try { await visit(list[next++]); }
      catch (caught) { error = caught; }
    }
  }
  await Promise.all(Array.from({length: count}, worker));
  if (error) throw error;
}

export async function loadGame({onProgress, onIssue, onWait, onStorageIssue} = {}) {
  if (!globalThis.crypto?.subtle) throw Error('请使用安全连接打开游戏，以便校验下载的资源。');
  let cache, warned = false;
  const warn = () => {
    if (warned) return;
    warned = true;
    onStorageIssue?.('浏览器无法保留部分游戏文件。下次游玩时可能需要补下载。');
  };
  try { cache = await caches.open(cacheName); } catch { warn(); }

  // Hash the compressed bytes on every read, including reads from disk. Cache
  // names never depend on a page version or account. No save files live here.
  async function get(part, background) {
    const [hash, size] = part;
    const url = new URL(hash.slice(0, 24) + '.part', base).href;
    let corrupt = false;
    try {
      const saved = await cache?.match(url);
      if (saved) {
        const bytes = new Uint8Array(await saved.arrayBuffer());
        if (await valid(bytes, hash, size)) return {bytes, cached:true};
        corrupt = true;
        await cache.delete(url);
      }
    } catch { warn(); }
    for (let attempt = 0; ; attempt++) {
      try {
        const bytes = await request(url, size, background, corrupt || attempt > 0);
        if (!await valid(bytes, hash, size)) throw Error('资源校验未通过');
        try { await cache?.put(url, new Response(bytes)); }
        catch { warn(); }
        return {bytes, cached:false};
      } catch (cause) {
        if (attempt > 0 || navigator.onLine === false)
          throw Error('部分游戏文件下载失败，请检查网络后重试。已缓存的部分会保留。', {cause});
      }
    }
  }

  const wasmBinary = new Uint8Array(sum(manifest.wasm, 2));
  const earlyEnd = sum(manifest.early, 2), end = earlyEnd + sum(manifest.late, 2);
  let pak = new Uint8Array(end), fs;
  function layout(parts, offset = 0) {
    return parts.map(part => {
      const start = offset;
      offset += part[2];
      return {part, start, end: offset};
    });
  }
  const opening = [...layout(manifest.wasm).map(row => ({...row, wasm:true})), ...layout(manifest.early)];
  const tail = layout(manifest.late, earlyEnd);
  const progress = stage => {
    const total = stage === 'initial' ? initialBytes : backgroundBytes;
    let loaded = 0, cached = 0;
    return (size = 0, reused = false) => {
      loaded += size;
      if (reused) cached += size;
      onProgress?.({stage, total, loaded, cached});
    };
  };
  const initial = progress('initial'), remaining = progress('background');
  initial();
  await parallel(opening, 4, async ({part, start, wasm}) => {
    const {bytes, cached} = await get(part, false);
    (wasm ? wasmBinary : pak).set(await inflate(bytes, part[2]), start);
    initial(part[1], cached);
  });

  function install(FS) {
    if (fs) throw Error('游戏文件已装载。');
    fs = FS;
    fs.mkdirTree('/properties');
    for (const [name, [offset, size]] of Object.entries(manifest.loose)) {
      const config = pak.subarray(offset, offset + size).map(x => x ^ 247);
      fs.writeFile('/properties/' + name, config);
    }
    fs.writeFile('/main.pak', pak, {canOwn:true});
    pak = null;
  }

  function load(row, lowPriority) {
    if (row.ready) return;
    if (!row.pending) row.pending = (async () => {
      const {bytes, cached} = await get(row.part, lowPriority);
      const data = await inflate(bytes, row.part[2]);
      // Preserve the inode and position of the native engine's open file.
      const file = fs.open('/main.pak', 'r+');
      try {
        if (fs.write(file, data, 0, data.length, row.start) !== data.length)
          throw Error('游戏文件暂时无法载入。');
      } finally { fs.close(file); }
      row.ready = true;
      remaining(row.part[1], cached);
      if (resume && !missing(resume.start, resume.count).length) {
        resume.ok();
        resume = null;
      }
    })().finally(() => { row.pending = null; });
    return row.pending;
  }
  function missing(start, count) {
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(count) ||
        start < 0 || count < 0 || start + count > end) throw Error('无效的游戏文件位置。');
    if (!count || start + count <= earlyEnd) return [];
    return tail.filter(row => !row.ready && row.start < start + count && row.end > start);
  }

  // Retry only missing pieces. A request made by the native game bypasses the
  // background queue and suspends that read until all of its pieces are ready.
  let batch, resume;
  function background() {
    if (!fs) throw Error('请先装载游戏文件。');
    if (resume) {
      onIssue?.('');
      resume.ok();
      resume = null;
    }
    if (batch) return batch;
    onIssue?.('');
    remaining();
    batch = parallel(tail, 2, row => load(row, true)).then(() => {
      globalThis.removeEventListener('online', background);
      onIssue?.('');
      return true;
    }, error => {
      batch = null;
      onIssue?.(error.message);
      return false;
    });
    globalThis.addEventListener('online', background);
    return batch;
  }
  async function pvzWaitBytes(start, count) {
    onWait?.(true);
    try {
      while (missing(start, count).length) {
        try {
          await parallel(missing(start, count), 2, row => load(row, false));
        } catch (error) {
          if (!missing(start, count).length) break;
          const retry = new Promise(ok => { resume = {ok, start, count}; });
          globalThis.addEventListener('online', background);
          onIssue?.(error.message);
          await retry;
        }
      }
    } finally { onWait?.(false); }
  }
  function instantiateWasm(imports, receive) {
    WebAssembly.instantiate(wasmBinary, imports)
      .then(({instance, module}) => receive(instance, module))
      .catch(error => window.Module.onAbort(error));
    return {};
  }
  return {
    install, background,
    options: {wasmBinary, instantiateWasm, pvzHasBytes: (pos, size) => missing(pos, size).length === 0, pvzWaitBytes},
  };
}
