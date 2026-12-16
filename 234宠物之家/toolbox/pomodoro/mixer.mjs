// Moodist Ambient Mixer engine & UI integrated into Study Pomodoro
import { CATEGORIES, CATEGORY_LABELS, PRESETS, SOUND_MAP, SOUNDS } from './sounds-data.mjs';
import { createKey } from './keys.mjs';

const OWNER = window.PetAccount?.owner || 'guest';
const STORE_KEY = `pet234.pomodoro.moodist.1.${OWNER}`;

export function createMoodistMixer(mount) {
  const $ = id => document.getElementById(id);

  let state = {
    master: 0.72,
    muted: false,
    syncPomodoro: false,
    activePreset: '',
    tracks: {}, // { [soundId]: volume 0..1 }
    savedCustom: null // { [soundId]: volume 0..1 }
  };

  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
    if (raw && typeof raw === 'object') {
      if (typeof raw.master === 'number') state.master = Math.max(0, Math.min(1, raw.master));
      if (typeof raw.syncPomodoro === 'boolean') state.syncPomodoro = raw.syncPomodoro;
      if (raw.tracks && typeof raw.tracks === 'object') {
        for (const [id, v] of Object.entries(raw.tracks)) {
          if (SOUND_MAP.has(id) && typeof v === 'number') state.tracks[id] = Math.max(0.05, Math.min(1, v));
        }
      }
      if (raw.savedCustom && typeof raw.savedCustom === 'object') {
        state.savedCustom = raw.savedCustom;
      }
    }
  } catch {}

  function persist() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch {}
  }

  // Runtime HTMLAudioElement pool (lazy created only when user enables a sound)
  const audioPool = new Map();
  let playing = false; // Whether global mixer is currently outputting audio
  let pausedByPomodoro = false;
  let activeCategory = 'all';
  let searchQuery = '';

  const soundCardRefs = new Map(); // id -> { key, slider, card }
  const categoryChipRefs = new Map();
  const presetChipRefs = new Map();

  function setMixerNotice(msg) {
    const el = $('mood-status');
    if (el) el.textContent = msg;
  }

  function effectiveVolume(id) {
    const v = state.tracks[id] ?? 0.5;
    if (state.muted || !playing) return 0;
    return Math.max(0, Math.min(1, v * state.master));
  }

  function ensureAudio(id) {
    if (audioPool.has(id)) return audioPool.get(id);
    const meta = SOUND_MAP.get(id);
    if (!meta) return null;
    const audio = new Audio();
    audio.src = meta.src;
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = effectiveVolume(id);
    audio.addEventListener('canplay', () => {
      const ref = soundCardRefs.get(id);
      if (ref) ref.key.update({ loading: false });
    });
    audio.addEventListener('error', () => {
      const ref = soundCardRefs.get(id);
      if (ref) ref.key.update({ loading: false });
      setMixerNotice(`音频「${meta.label}」暂时加载失败，请稍后重试。`);
    });
    audioPool.set(id, audio);
    return audio;
  }

  function applyVolumes() {
    for (const [id, audio] of audioPool) {
      if (Object.hasOwn(state.tracks, id) && playing && !state.muted) {
        audio.volume = effectiveVolume(id);
        if (audio.paused) {
          audio.play().catch(() => {
            setMixerNotice('浏览器需要点击交互后才能播放音频，请点击「播放混音」。');
          });
        }
      } else {
        audio.volume = 0;
        if (!audio.paused) audio.pause();
      }
    }
  }

  function activeIds() {
    return Object.keys(state.tracks);
  }

  function toggleSound(id) {
    if (!SOUND_MAP.has(id)) return;
    state.activePreset = '';
    if (Object.hasOwn(state.tracks, id)) {
      delete state.tracks[id];
      const audio = audioPool.get(id);
      if (audio) { audio.pause(); audio.currentTime = 0; }
      if (activeIds().length === 0) playing = false;
    } else {
      state.tracks[id] = 0.55;
      playing = true;
      state.muted = false;
      pausedByPomodoro = false;
      const ref = soundCardRefs.get(id);
      if (ref) ref.key.update({ loading: true });
      ensureAudio(id);
    }
    persist();
    applyVolumes();
    syncUI();
  }

  function setTrackVolume(id, vol) {
    const clamped = Math.max(0.05, Math.min(1, Number(vol) || 0.5));
    state.tracks[id] = clamped;
    const audio = audioPool.get(id);
    if (audio && playing && !state.muted) audio.volume = effectiveVolume(id);
    const ref = soundCardRefs.get(id);
    if (ref) {
      ref.key.update({ badge: `${Math.round(clamped * 100)}%` });
      if (ref.slider && Math.abs(Number(ref.slider.value) - clamped * 100) > 0.5) {
        ref.slider.value = String(Math.round(clamped * 100));
      }
    }
    // Also sync active strip slider if present
    const stripSlider = document.querySelector(`input[data-strip-vol="${id}"]`);
    if (stripSlider && Math.abs(Number(stripSlider.value) - clamped * 100) > 0.5) {
      stripSlider.value = String(Math.round(clamped * 100));
    }
    const stripPct = document.querySelector(`[data-strip-pct="${id}"]`);
    if (stripPct) stripPct.textContent = `${Math.round(clamped * 100)}%`;
    persist();
  }

  function applyMix(mix, presetId = '', label = '') {
    // Pause old tracks not in new mix
    for (const [id, audio] of audioPool) {
      if (!Object.hasOwn(mix, id)) { audio.pause(); audio.currentTime = 0; }
    }
    state.tracks = {};
    for (const [id, vol] of Object.entries(mix)) {
      if (SOUND_MAP.has(id)) {
        state.tracks[id] = Math.max(0.05, Math.min(1, Number(vol) || 0.5));
        ensureAudio(id);
      }
    }
    state.activePreset = presetId;
    playing = activeIds().length > 0;
    state.muted = false;
    pausedByPomodoro = false;
    persist();
    applyVolumes();
    syncUI();
    if (label) setMixerNotice(`已开启场景「${label}」（${activeIds().length} 种声音叠加）`);
  }

  function clearAll() {
    for (const audio of audioPool.values()) { audio.pause(); audio.currentTime = 0; }
    state.tracks = {};
    state.activePreset = '';
    playing = false;
    pausedByPomodoro = false;
    persist();
    syncUI();
    setMixerNotice('已清空所有白噪音音轨。');
  }

  function randomizeMix() {
    const comfortable = SOUNDS.filter(s => ['rain', 'nature', 'places', 'things', 'noise'].includes(s.category) && !['ambulance-siren', 'construction-site', 'dog-barking', 'crowded-bar'].includes(s.id));
    const picked = [];
    const usedCat = new Set();
    const pool = [...comfortable].sort(() => Math.random() - 0.5);
    for (const item of pool) {
      if (picked.length >= 3) break;
      if (usedCat.has(item.category) && picked.length < 2) continue;
      usedCat.add(item.category);
      picked.push(item);
    }
    const mix = {};
    for (const p of picked) mix[p.id] = Number((0.3 + Math.random() * 0.45).toFixed(2));
    applyMix(mix, '', `随机灵感：${picked.map(p => p.label).join(' + ')}`);
  }

  function togglePlayPause() {
    const ids = activeIds();
    if (!ids.length) {
      // Load default library preset if nothing chosen yet
      applyMix(PRESETS[0].mix, PRESETS[0].id, PRESETS[0].label);
      return;
    }
    pausedByPomodoro = false;
    if (playing && !state.muted) {
      playing = false;
      setMixerNotice('已暂停白噪音混音。');
    } else {
      playing = true;
      state.muted = false;
      for (const id of ids) ensureAudio(id);
      setMixerNotice(`正在播放 ${ids.length} 种白噪音混音。`);
    }
    applyVolumes();
    syncUI();
  }

  function saveCustomPreset() {
    const ids = activeIds();
    if (!ids.length) {
      setMixerNotice('请先开启至少 1 种白噪音，再保存为「我的混音」。');
      return;
    }
    state.savedCustom = { ...state.tracks };
    state.activePreset = 'custom';
    persist();
    syncPresetChips();
    setMixerNotice(`已保存「我的混音」（${ids.length} 种声音），下次可一键恢复。`);
  }

  // Called by Study Pomodoro whenever focus state changes
  function syncFocusState({ running, mode }) {
    if (!state.syncPomodoro) return;
    const ids = activeIds();
    if (!ids.length) return;
    const isFocusing = running && mode === 0;
    if (isFocusing) {
      if (!playing || pausedByPomodoro) {
        playing = true;
        state.muted = false;
        pausedByPomodoro = false;
        for (const id of ids) ensureAudio(id);
        applyVolumes();
        syncUI();
      }
    } else if (playing) {
      playing = false;
      pausedByPomodoro = true;
      applyVolumes();
      syncUI();
    }
  }

  // Build Mixer toolbar Canvas keys
  const playKey = createKey({ id: 'mood-play', label: '播放混音', icon: 'play', variant: 'primary' }, togglePlayPause);
  const randKey = createKey({ id: 'mood-random', label: '随机混音', icon: 'shuffle', variant: 'subtle' }, randomizeMix);
  const saveKey = createKey({ id: 'mood-save', label: '存为我的混音', icon: 'save', variant: 'subtle' }, saveCustomPreset);
  const clearKey = createKey({ id: 'mood-clear', label: '清空全部', icon: 'clear', variant: 'subtle' }, clearAll);
  $('mood-toolbar').append(playKey, randKey, saveKey, clearKey);

  // Build preset Canvas chips
  function syncPresetChips() {
    const box = $('mood-presets');
    box.replaceChildren();
    presetChipRefs.clear();
    for (const p of PRESETS) {
      const k = createKey({
        label: p.label,
        variant: 'chip',
        className: 'wide',
        active: state.activePreset === p.id
      }, () => applyMix(p.mix, p.id, p.label));
      presetChipRefs.set(p.id, k);
      box.append(k);
    }
    if (state.savedCustom && Object.keys(state.savedCustom).length) {
      const ck = createKey({
        label: `★ 我的混音 (${Object.keys(state.savedCustom).length})`,
        variant: 'chip',
        className: 'xwide',
        active: state.activePreset === 'custom'
      }, () => applyMix(state.savedCustom, 'custom', '我的混音'));
      presetChipRefs.set('custom', ck);
      box.append(ck);
    }
  }

  // Build category Canvas chips
  for (const cat of CATEGORIES) {
    const count = cat.id === 'all' ? SOUNDS.length
      : cat.id === 'active' ? activeIds().length
      : SOUNDS.filter(s => s.category === cat.id).length;
    const chip = createKey({
      label: cat.id === 'active' ? `${cat.label} (${count})` : cat.label,
      variant: 'chip',
      active: activeCategory === cat.id
    }, () => {
      activeCategory = cat.id;
      for (const [id, ref] of categoryChipRefs) ref.update({ active: id === activeCategory });
      renderSoundGrid();
    });
    categoryChipRefs.set(cat.id, chip);
    $('mood-categories').append(chip);
  }

  function renderActiveStrip() {
    const box = $('mood-active-strip');
    const ids = activeIds();
    box.hidden = ids.length === 0;
    box.replaceChildren();
    if (!ids.length) return;

    const head = document.createElement('div');
    head.className = 'mood-strip-head';
    head.textContent = `当前正在混音（${ids.length} 种）`;
    box.append(head);

    const row = document.createElement('div');
    row.className = 'mood-strip-items';
    for (const id of ids) {
      const meta = SOUND_MAP.get(id);
      if (!meta) continue;
      const item = document.createElement('div');
      item.className = 'mood-strip-item';

      const top = document.createElement('div');
      top.className = 'mood-strip-top';
      const title = document.createElement('span');
      title.textContent = meta.label;
      const pct = document.createElement('small');
      pct.dataset.stripPct = id;
      pct.textContent = `${Math.round((state.tracks[id] ?? 0.5) * 100)}%`;
      const offKey = createKey({
        label: '关闭',
        variant: 'chip',
        className: 'mini',
        ariaLabel: `关闭 ${meta.label}`
      }, () => toggleSound(id));
      top.append(title, pct, offKey);

      const slider = document.createElement('input');
      slider.type = 'range';
      slider.min = '5';
      slider.max = '100';
      slider.value = String(Math.round((state.tracks[id] ?? 0.5) * 100));
      slider.dataset.stripVol = id;
      slider.setAttribute('aria-label', `${meta.label}音量`);
      slider.oninput = () => setTrackVolume(id, Number(slider.value) / 100);

      item.append(top, slider);
      row.append(item);
    }
    box.append(row);
  }

  function renderSoundGrid() {
    const grid = $('mood-grid');
    grid.replaceChildren();
    soundCardRefs.clear();
    const q = searchQuery.trim().toLowerCase();

    const list = SOUNDS.filter(s => {
      if (activeCategory === 'active' && !Object.hasOwn(state.tracks, s.id)) return false;
      if (activeCategory !== 'all' && activeCategory !== 'active' && s.category !== activeCategory) return false;
      if (!q) return true;
      return s.label.toLowerCase().includes(q)
        || s.en.toLowerCase().includes(q)
        || (CATEGORY_LABELS[s.category] || '').includes(q);
    });

    if (!list.length) {
      const empty = document.createElement('p');
      empty.className = 'mood-empty';
      empty.textContent = activeCategory === 'active'
        ? '当前还没有开启白噪音，点击下方任意声音或一键场景即可开始混音。'
        : '没有找到匹配的声音，试试“雨”“火”“图书馆”或“风”。';
      grid.append(empty);
      return;
    }

    for (const s of list) {
      const on = Object.hasOwn(state.tracks, s.id);
      const vol = on ? state.tracks[s.id] : 0.55;
      const card = document.createElement('div');
      card.className = `mood-card${on ? ' is-on' : ''}`;

      const key = createKey({
        label: s.label,
        sub: CATEGORY_LABELS[s.category] || '',
        badge: on ? `${Math.round(vol * 100)}%` : '',
        icon: s.category,
        variant: 'sound',
        active: on,
        ariaLabel: `${s.label}（${CATEGORY_LABELS[s.category]}）${on ? '已开启' : '未开启'}`
      }, () => toggleSound(s.id));

      const slider = document.createElement('input');
      slider.type = 'range';
      slider.className = 'mood-vol';
      slider.min = '5';
      slider.max = '100';
      slider.value = String(Math.round(vol * 100));
      slider.disabled = !on;
      slider.setAttribute('aria-label', `${s.label} 音量`);
      slider.oninput = () => setTrackVolume(s.id, Number(slider.value) / 100);

      soundCardRefs.set(s.id, { key, slider, card });
      card.append(key, slider);
      grid.append(card);
    }
  }

  function syncUI() {
    const ids = activeIds();
    playKey.update({
      label: playing && !state.muted && ids.length ? `暂停混音 (${ids.length})` : (ids.length ? `播放混音 (${ids.length})` : '一键自习室'),
      icon: playing && !state.muted && ids.length ? 'pause' : 'play',
      variant: playing && !state.muted && ids.length ? 'rust' : 'primary'
    });
    clearKey.update({ disabled: ids.length === 0 });
    saveKey.update({ disabled: ids.length === 0 });
    categoryChipRefs.get('active')?.update({ label: `已开启 (${ids.length})` });

    const masterEl = $('mood-master');
    if (masterEl) masterEl.value = String(Math.round(state.master * 100));
    const masterPct = $('mood-master-pct');
    if (masterPct) masterPct.textContent = `${Math.round(state.master * 100)}%`;
    const syncEl = $('mood-sync');
    if (syncEl) syncEl.checked = state.syncPomodoro;

    syncPresetChips();
    renderActiveStrip();
    renderSoundGrid();
  }

  // Bind native controls (master volume slider, sync checkbox, search input)
  $('mood-master').addEventListener('input', e => {
    state.master = Math.max(0, Math.min(1, Number(e.target.value) / 100));
    $('mood-master-pct').textContent = `${Math.round(state.master * 100)}%`;
    applyVolumes();
    persist();
  });

  $('mood-sync').addEventListener('change', e => {
    state.syncPomodoro = !!e.target.checked;
    persist();
    setMixerNotice(state.syncPomodoro ? '已开启番茄钟联动：开始专注自动播放，暂停/休息自动静音。' : '已关闭番茄钟联动，白噪音独立控制。');
  });

  $('mood-search').addEventListener('input', e => {
    searchQuery = e.target.value || '';
    renderSoundGrid();
  });

  syncUI();
  return { syncFocusState };
}
