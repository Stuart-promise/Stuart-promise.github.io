const cacheName = 'slay-the-spire-original-assets-v1';
const shaPattern = /^[a-f0-9]{64}$/;

async function assertContent(bytes, expectedSize, expectedSha) {
    if (bytes.byteLength !== expectedSize) throw new Error('Unexpected resource size');
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
    const hex = Array.from(hash, byte => byte.toString(16).padStart(2, '0')).join('');
    if (hex !== expectedSha) throw new Error('Resource checksum mismatch');
}

async function indexAt(url, cache) {
    let response;
    try {
        response = await fetch(url, {cache: 'no-cache'});
    } catch (networkError) {
        const stored = await cache?.match(url).catch(() => undefined);
        if (!stored) throw networkError;
        return stored.json();
    }
    if (!response.ok) throw new Error(`Game resource index returned HTTP ${response.status}`);
    return response.json();
}

async function fetchRange(url, archiveSize, first, last) {
    const response = await fetch(url, {
        headers: {Range: `bytes=${first}-${last}`}, cache: 'no-store',
    });
    const expected = `bytes ${first}-${last}/${archiveSize}`;
    if (response.status !== 206 || response.headers.get('content-range') !== expected || !response.body) {
        await response.body?.cancel();
        throw new Error('Game host did not return the exact requested byte range');
    }
    return response;
}

async function unpack(stream, method, size, sha) {
    const content = method === 8 ? stream.pipeThrough(new DecompressionStream('deflate-raw')) : stream;
    const bytes = new Uint8Array(await new Response(content).arrayBuffer());
    await assertContent(bytes, size, sha);
    return bytes;
}

/**
 * Read original JAR entries by their case-sensitive classpath names.
 * The asset index lives on the site's cloud server or the game's own origin.
 */
export async function openSpireArchive(manifestURL) {
    const url = new URL(manifestURL, globalThis.location?.href);
    if (globalThis.location && url.origin !== location.origin && url.origin !== 'https://111.228.4.20') {
        throw new Error('Unrecognized game resource origin');
    }
    const cache = await globalThis.caches?.open(cacheName).catch(() => undefined);
    const manifest = await indexAt(url, cache);
    const archive = manifest.archive;
    if (manifest.version !== 1 || !archive || !shaPattern.test(archive.sha256)
        || !Number.isSafeInteger(archive.size) || archive.size < 1 || !Array.isArray(manifest.entries)) {
        throw new Error('Invalid game resource index');
    }
    const jarURL = new URL(archive.url, url);
    if (jarURL.origin !== url.origin) throw new Error('Game archive must use the index origin');
    const entries = new Map();
    for (const row of manifest.entries) {
        const [path, offset, length, size, method, sha] = row;
        if (typeof path !== 'string' || !path || !Number.isSafeInteger(offset) || offset < 0
            || !Number.isSafeInteger(length) || length < 0 || length > archive.size - offset
            || !Number.isSafeInteger(size) || size < 0 || ![0, 8].includes(method) || !shaPattern.test(sha)) {
            throw new Error('Invalid game resource metadata');
        }
        // A JAR can repeat metadata paths. Java ZipFile resolves the last occurrence.
        entries.set(path, row);
    }
    await cache?.put(url, new Response(JSON.stringify(manifest), {
        headers: {'Content-Type': 'application/json'},
    })).catch(() => {});

    async function load(row) {
        const [, offset, length, size, method, sha] = row;
        const cacheURL = new URL(`./.spire-resource-cache/v1/${sha}`, url);
        const stored = await cache?.match(cacheURL).catch(() => undefined);
        if (stored) {
            try {
                const bytes = new Uint8Array(await stored.arrayBuffer());
                await assertContent(bytes, size, sha);
                return bytes;
            } catch {
                await cache.delete(cacheURL).catch(() => {});
            }
        }
        let bytes;
        if (length > 0) {
            const response = await fetchRange(jarURL, archive.size, offset, offset + length - 1);
            bytes = await unpack(response.body, method, size, sha);
        } else {
            bytes = new Uint8Array();
            await assertContent(bytes, size, sha);
        }
        await cache?.put(cacheURL, new Response(bytes)).catch(() => {});
        return bytes;
    }

    // Consecutive assets share a range request and a persistent cache entry.
    async function readGroup(group) {
        const first = group[0][1];
        const lastRow = group[group.length - 1];
        const last = lastRow[1] + lastRow[2] - 1;
        const cacheURL = new URL(`./.spire-range-cache/${archive.sha256}/${first}-${last}`, url);

        async function decode(payload) {
            if (payload.size !== last - first + 1) throw new Error('Truncated game resource range');
            const result = [];
            for (const [path, offset, length, size, method, sha] of group) {
                const stream = payload.slice(offset - first, offset - first + length).stream();
                result.push([path, await unpack(stream, method, size, sha)]);
            }
            return result;
        }

        const cached = await cache?.match(cacheURL).catch(() => undefined);
        if (cached) {
            try {
                return await decode(await cached.blob());
            } catch {
                await cache.delete(cacheURL).catch(() => {});
            }
        }
        const response = await fetchRange(jarURL, archive.size, first, last);
        const blob = await response.blob();
        const files = await decode(blob);
        // The Cache API rejects HTTP 206. Store a synthetic 200 at the range-specific key.
        await cache?.put(cacheURL, new Response(blob)).catch(() => {});
        return files;
    }

    const pending = new Map();
    return {
        has(path) { return entries.has(path); },
        async loadGameAssets(visit, onProgress = () => {}) {
            if (manifest.gameAssets !== true) throw new Error('A game-only asset pack is required');
            const groups = [];
            let group;
            let total = 0;
            for (const row of [...entries.values()].sort((a, b) => a[1] - b[1])) {
                if (!group || row[1] + row[2] - group[0][1] > 4 * 1024 * 1024) {
                    group = [];
                    groups.push(group);
                }
                group.push(row);
                total += row[3];
            }
            let completed = 0;
            let index = 0;
            let failed = false;
            async function worker() {
                try {
                    while (!failed && index < groups.length) {
                        const files = await readGroup(groups[index++]);
                        for (const [path, bytes] of files) {
                            visit(path, bytes);
                            completed += bytes.byteLength;
                        }
                        onProgress(completed, total);
                    }
                } catch (error) {
                    failed = true;
                    throw error;
                }
            }
            const outcomes = await Promise.allSettled([worker(), worker()]);
            const failure = outcomes.find(outcome => outcome.status === 'rejected');
            if (failure) throw failure.reason;
        },
        read(path) {
            const row = entries.get(path);
            if (!row) return Promise.reject(new Error(`Unknown game resource: ${path}`));
            let request = pending.get(path);
            if (!request) {
                request = load(row).finally(() => { pending.delete(path); });
                pending.set(path, request);
            }
            return request;
        },
    };
}

/**
 * Populate Emscripten's MEMFS with the exact game assets before callMain.
 * For modularized builds pass instance.FS. Keep saves under a separate mount.
 */
export async function mountSpireAssets(FS, indexURL, {root = '/assets', onProgress} = {}) {
    if (!/^\/(?:[\w.-]+\/)*[\w.-]+$/.test(root) || root.split('/').some(part => part === '..' || part === '.')) {
        throw new Error('Expected an absolute game asset directory');
    }
    const archive = await openSpireArchive(indexURL);
    const created = !FS.analyzePath(root).exists;
    if (!created && FS.readdir(root).length !== 2) throw new Error(`Asset directory is already in use: ${root}`);
    FS.mkdirTree(root);
    const directories = new Set([root]);
    const installed = [];
    try {
        await archive.loadGameAssets((path, bytes) => {
            if (!path || path.includes('\\') || path.split('/').some(part => !part || part === '..' || part === '.')) {
                throw new Error(`Invalid asset path: ${path}`);
            }
            const full = root + '/' + path;
            const slash = full.lastIndexOf('/');
            const parent = full.slice(0, slash);
            if (!directories.has(parent)) {
                FS.mkdirTree(parent);
                for (let current = parent; !directories.has(current); current = current.slice(0, current.lastIndexOf('/'))) {
                    directories.add(current);
                }
            }
            // canOwn avoids allocating a second copy of each uncompressed file.
            FS.createDataFile(parent, full.slice(slash + 1), bytes, true, false, true);
            installed.push(full);
        }, onProgress);
    } catch (error) {
        for (const path of installed) FS.unlink(path);
        for (const directory of [...directories].sort((a, b) => b.length - a.length)) {
            if (directory !== root || created) FS.rmdir(directory);
        }
        throw error;
    }
    return installed.length;
}
