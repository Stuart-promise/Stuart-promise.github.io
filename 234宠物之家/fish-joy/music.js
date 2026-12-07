(() => {
  'use strict';
  const button = document.getElementById('music-toggle');
  const audio = document.getElementById('sea-music');
  const key = 'pet234:fish-joy:music';
  let enabled = true;
  try { enabled = localStorage.getItem(key) !== 'off'; } catch { /* optional preference */ }
  let playing = false, interacted = false;
  audio.volume = .42;
  function sync() {
    button.textContent = enabled ? '音乐开' : '音乐关';
    button.setAttribute('aria-pressed', String(enabled));
    if (!enabled || !playing || !interacted || document.hidden) audio.pause();
    else if (audio.paused) audio.play().catch(() => { /* Retry on the next user gesture. */ });
  }
  function unlock(event) {
    if (event.target === button) return;
    interacted = true;
    if (audio.paused) sync();
  }
  document.addEventListener('pointerdown', unlock, {passive:true});
  document.addEventListener('keydown', unlock);
  button.addEventListener('click', () => {
    interacted = true;
    enabled = !enabled;
    try { localStorage.setItem(key, enabled ? 'on' : 'off'); } catch { /* optional preference */ }
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', () => audio.pause());
  window.FishJoyMusic = {setPlaying(value) { playing = value; sync(); }};
  sync();
})();
