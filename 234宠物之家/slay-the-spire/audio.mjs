export function makeAudio(readResource) {
  const context = new AudioContext();
  const assets = new Map();
  const voices = new Map();
  let next = 1;

  function unlock() {
    if (context.state !== 'running') context.resume().catch(() => {});
    for (const a of assets.values()) {
      if (a.music && a.wanted && a.media?.paused) a.media.play().catch(() => {});
    }
  }
  window.addEventListener('pointerdown', unlock);
  window.addEventListener('keydown', unlock);
  function load(getBytes, music) {
    const id = next++;
    assets.set(id, {getBytes, music, volume: 1, loop: false});
    return id;
  }
  function musicElement(a) {
    if (!a.ready) {
      a.ready = Promise.resolve().then(a.getBytes).then(bytes => {
        if (a.released) return null;
        const wav = bytes[0] === 82 && bytes[1] === 73;
        a.url = URL.createObjectURL(new Blob([bytes], {type: wav ? 'audio/wav' : 'audio/ogg'}));
        a.media = new Audio(a.url);
        a.media.onended = () => { if (!a.loop) a.wanted = false; };
        a.media.volume = a.volume;
        a.media.loop = a.loop;
        return a.media;
      }).catch(error => { a.ready = null; throw error; });
    }
    return a.ready;
  }
  window.addEventListener('online', () => {
    for (const a of assets.values()) if (a.music && a.wanted && !a.media) {
      musicElement(a).then(media => { if (a.wanted && media) return media.play(); }).catch(() => {});
    }
  });
  function end(v) {
    if (v.node) {
      v.node.onended = null;
      v.node.stop();
      v.node.disconnect();
      v.node = null;
    }
    v.gain.disconnect();
    v.pan.disconnect();
  }
  function start(v, buffer) {
    if (v.paused || !voices.has(v.id) || v.node) return;
    const node = context.createBufferSource();
    v.node = node;
    node.buffer = buffer;
    node.loop = v.loop;
    node.playbackRate.value = v.pitch;
    node.connect(v.gain);
    v.gain.connect(v.pan);
    v.pan.connect(context.destination);
    node.onended = () => { if (v.node === node) { node.disconnect(); v.gain.disconnect(); v.pan.disconnect(); voices.delete(v.id); } };
    v.started = context.currentTime;
    node.start(0, v.offset % buffer.duration);
  }
  function playSound(assetId, volume, pitch, pan, loop) {
    const a = assets.get(assetId);
    if (!a || a.music) return 0;
    if (!a.decoded) {
      a.decoded = Promise.resolve().then(a.getBytes).then(bytes =>
        context.decodeAudioData(bytes.slice().buffer)).catch(error => { a.decoded = null; throw error; });
    }
    const id = next++;
    const v = {id, assetId, gain: context.createGain(), pan: context.createStereoPanner(), pitch, loop, paused: false, offset: 0};
    v.gain.gain.value = Math.max(0, volume);
    v.pan.pan.value = Math.max(-1, Math.min(1,pan));
    voices.set(id,v);
    a.decoded.then(buf => start(v,buf)).catch(() => { end(v); voices.delete(id); });
    return id;
  }
  function action(id, cmd, value) {
    const a = assets.get(id);
    if (a?.music) {
      if (cmd === 3) { a.volume = Math.max(0,Math.min(1,value)); if (a.media) a.media.volume = a.volume; }
      if (cmd === 5) { a.loop = !!value; if (a.media) a.media.loop = a.loop; }
      if (cmd === 2) { a.wanted = true; musicElement(a).then(media => {
        if (media && a.wanted) return media.play();
      }).catch(() => {}); }
      if (cmd === 0 || cmd === 1) { a.wanted = false; if (a.media) { a.media.pause(); if (cmd === 0) a.media.currentTime = 0; } }
      return;
    }
    const v = voices.get(id);
    if (!v) return;
    if (cmd === 0) { end(v); voices.delete(id); }
    if (cmd === 1 && !v.paused) {
      if (v.node) v.offset += (context.currentTime - v.started) * v.pitch;
      v.paused = true; end(v);
    }
    if (cmd === 2 && v.paused) {
      v.paused = false;
      assets.get(v.assetId)?.decoded?.then(buf => start(v,buf)).catch(() => {});
    }
    if (cmd === 3) v.gain.gain.value = Math.max(0,value);
    if (cmd === 4) {
      if (v.node) { v.offset += (context.currentTime - v.started) * v.pitch; v.started = context.currentTime; v.node.playbackRate.value = value; }
      v.pitch = value;
    }
    if (cmd === 5) { v.loop = !!value; if (v.node) v.node.loop = v.loop; }
  }
  function free(id) {
    const a = assets.get(id);
    if (!a) return;
    a.released = true;
    a.wanted = false;
    if (a.media) { a.media.pause(); a.media.removeAttribute('src'); a.media.load(); URL.revokeObjectURL(a.url); }
    for (const v of voices.values()) if (v.assetId === id) action(v.id,0,0);
    assets.delete(id);
  }
  return {
    unlock, load: (bytes,music) => load(() => bytes,music),
    loadPath: (p,music,fs) => load(() => readResource && p.startsWith('/assets/') ?
      readResource(p.slice(8)) : fs.readFile(p),music),
    playSound, action, free, playing: id => Number(!!assets.get(id)?.wanted)
  };
}
