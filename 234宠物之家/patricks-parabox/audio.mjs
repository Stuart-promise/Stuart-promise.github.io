const musicVoices = new Map();
const samples = new Map();
const assetRoot = new URL('./Audio/', import.meta.url);
const media = document.createElement('audio');
const ext = media.canPlayType('audio/ogg; codecs="vorbis"') ? '.ogg' : '.m4a';
const levels = {music: 1, effects: 1};
let loops = {};
let loopsLoaded = false, loopRetryAt = 0;
let context, output, nextId = 1, started = false;

function audioUrl(name) {
  // Without a controlling worker (e.g. private browsing), use the audio host directly.
  const root = navigator.serviceWorker?.controller ? assetRoot : 'https://111.228.4.20/game-assets/pages-0ed4cd7b/patricks-parabox/Audio/';
  return new URL(name + ext, root).href;
}

function resume(media) {
  if (document.hidden) return;
  media.play().catch(() => {});
}

function effectBuffer(name) {
  if (!context) return Promise.resolve(null);
  if (!samples.has(name)) {
    const task = fetch(audioUrl(name)).then(response => {
      if (!response.ok) throw Error(String(response.status));
      return response.arrayBuffer();
    }).then(bytes => context.decodeAudioData(bytes)).catch(() => {
      samples.delete(name);
      return null;
    });
    samples.set(name, task);
  }
  return samples.get(name);
}

export function unlockAudio(warm = true) {
  if (warm && !loopsLoaded && performance.now() >= loopRetryAt) {
    loopRetryAt = Infinity;
    fetch(new URL('loops.json', assetRoot)).then(async response => {
      if (!response.ok) throw Error(String(response.status));
      loops = await response.json();
      loopsLoaded = true;
    }).catch(() => {
      loopRetryAt = performance.now() + 5000;
      setTimeout(() => { if (!document.hidden && started && !loopsLoaded) unlockAudio(); }, 5100);
    });
  }
  if (!started) {
    started = true;
    const AudioEngine = window.AudioContext || window.webkitAudioContext;
    if (AudioEngine) {
      try {
        context = new AudioEngine();
        output = context.createGain();
        output.gain.value = levels.effects;
        output.connect(context.destination);
      } catch { /* HTML audio is also available for sound effects. */ }
    }
  }
  if (warm) for (const name of ['Move', 'Move-push', 'Undo', 'Bump', 'MenuSelect']) effectBuffer('SFX/' + name);
  if (context?.state === 'suspended') context.resume().catch(() => {});
  for (const voice of musicVoices.values()) {
    if (voice.current?.media.paused) resume(voice.current.media);
  }
}

function playEffect(name) {
  if (document.hidden || !levels.effects) return;
  if (!context || !output) {
    const fx = new Audio(audioUrl(name));
    fx.volume = levels.effects;
    resume(fx);
    return;
  }
  const requested = performance.now();
  effectBuffer(name).then(buffer => {
    if (!buffer || context.state !== 'running' || document.hidden || performance.now() - requested > 800) return;
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(output);
    source.onended = () => source.disconnect();
    source.start();
  });
}

function effectName(path, push, depth, infinity, possess, pop) {
  const sign = n => n > 0 ? '-up' : n < 0 ? '-down' : '';
  switch (path) {
    case 'SFX/Move': case 'SFX/Undo': case 'SFX/Redo': return path + (push ? '-push' : '');
    case 'SFX/Landing': return path + sign(depth);
    case 'SFX/Possess': return path + sign(possess);
    case 'SFX/Enter': return path + sign(depth) + (infinity ? '-infinity' : '');
    case 'SFX/CelebrationPop': return path + (pop >= 0.67 ? '-high' : pop >= 0.33 ? '-mid' : '');
    default: return path;
  }
}

function setGain(track, value, fade = 0.09) {
  if (!track) return;
  if (track.gain) {
    track.gain.gain.setTargetAtTime(value, context.currentTime, fade);
  } else {
    track.media.volume = value;
  }
}

function dispose(track, fade = false) {
  if (!track || track.closing) return;
  track.closing = true;
  const remove = () => {
    track.media.pause();
    track.media.removeAttribute('src');
    track.media.load();
    track.gain?.disconnect();
    track.node?.disconnect();
  };
  if (!fade || !track.gain) return remove();
  setGain(track, 0, 0.04);
  setTimeout(remove, 220);
}

function switchMusic(voice) {
  const key = voice.path + (voice.title ? '-title' : voice.hub && voice.path.startsWith('Music/Area_') ? '-hub' : '');
  if (voice.pending?.key === key || voice.current?.key === key) {
    if (voice.pending && voice.pending.key !== key) { dispose(voice.pending); voice.pending = null; }
    return;
  }
  dispose(voice.pending);
  clearTimeout(voice.retry);
  const element = new Audio();
  const track = {media: element, key};
  voice.pending = track;
  element.crossOrigin = 'anonymous';
  element.preload = 'auto';
  if (context) {
    track.node = context.createMediaElementSource(element);
    track.gain = context.createGain();
    track.gain.gain.value = 0;
    track.node.connect(track.gain).connect(context.destination);
  }
  function repeat() {
    if (voice.current !== track || track.closing) return;
    const bounds = loops[key] || loops[voice.path];
    if (!bounds && key === 'Music/Credits') return;
    const end = bounds?.loopEnd || element.duration;
    if (element.ended || element.currentTime >= end) {
      const start = bounds?.loopStart || 0;
      element.currentTime = Math.min(start, Math.max(0, element.duration - 0.05));
      resume(element);
    }
  }
  element.addEventListener('timeupdate', repeat);
  element.addEventListener('ended', repeat);
  element.addEventListener('canplay', () => {
    if (voice.pending !== track || track.closing) return;
    const previous = voice.current;
    if (previous && Number.isFinite(element.duration)) {
      const time = previous.media.currentTime;
      if (time < element.duration) element.currentTime = time;
    }
    voice.current = track;
    voice.pending = null;
    voice.failures = 0;
    setGain(track, levels.music * (voice.paused ? 0.12 : 1));
    resume(element);
    dispose(previous, true);
  }, {once:true});
  element.addEventListener('error', () => {
    if (voice.pending !== track && voice.current !== track) return;
    if (voice.pending === track) voice.pending = null;
    if (voice.current === track) voice.current = null;
    dispose(track);
    const delay = Math.min(30000, 1000 * 2 ** Math.min(voice.failures++, 5));
    clearTimeout(voice.retry);
    voice.retry = setTimeout(() => switchMusic(voice), delay);
  }, {once:true});
  element.src = audioUrl(key);
  element.load();
}

window.ParaboxAudio = {
  play(path, push, depth, infinity, possess, pop) {
    if (path.startsWith('SFX/')) {
      playEffect(effectName(path, push, depth, infinity, possess, pop));
      return 0;
    }
    if (!path.startsWith('Music/')) return 0;
    const id = nextId++;
    const voice = {path, failures: 0};
    musicVoices.set(id, voice);
    // The game posts the initial state immediately after starting the event.
    queueMicrotask(() => { if (musicVoices.has(id)) switchMusic(voice); });
    return id;
  },
  parameter(id, key, value) {
    const voice = musicVoices.get(id);
    if (!voice) return;
    if (key === 'Paused') {
      voice.paused = Boolean(value);
      setGain(voice.current, levels.music * (voice.paused ? 0.12 : 1));
    } else {
      if (key === 'Title') voice.title = Boolean(value);
      if (key === 'InPuzzle') voice.hub = value < 0.5;
      queueMicrotask(() => { if (musicVoices.has(id)) switchMusic(voice); });
    }
  },
  stop(id) {
    const voice = musicVoices.get(id);
    if (!voice) return;
    musicVoices.delete(id);
    clearTimeout(voice.retry);
    const pending = voice.pending, current = voice.current;
    voice.pending = voice.current = null;
    dispose(pending);
    dispose(current, true);
  },
  volume(music, value) {
    value = Math.max(0, Math.min(1, value));
    if (music) {
      levels.music = value;
      for (const voice of musicVoices.values()) setGain(voice.current, value * (voice.paused ? 0.12 : 1));
    } else {
      levels.effects = value;
      if (output) output.gain.value = value;
    }
  }
};

for (const event of ['pointerdown', 'keydown']) window.addEventListener(event, () => {
  if (started) unlockAudio();
}, {capture:true});
document.addEventListener('visibilitychange', () => {
  if (!started) return;
  if (document.hidden) {
    for (const voice of musicVoices.values()) voice.current?.media.pause();
    context?.suspend().catch(() => {});
  } else unlockAudio();
});
