import { CHANNELS, channelPlayUrl, channelSourceLabel } from './channels.js';
import { beijingDateKey, dateTabMeta, fetchEpg, formatHHMM, getLiveSnapshot } from './epg.js';
import { createKey } from './keys.js';

const $ = id => document.getElementById(id);
const OWNER = window.PetAccount?.owner || 'guest';
const STORE_KEY = `pet234:tv:v1:${OWNER}`;
const PLAYER_WIN_NAME = 'pet234_tv_screen';

function loadPrefs() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
    return {
      currentNum: Number.isInteger(raw.currentNum) && raw.currentNum >= 1 && raw.currentNum <= CHANNELS.length ? raw.currentNum : 1,
      favorites: Array.isArray(raw.favorites) ? raw.favorites.filter(n => Number.isInteger(n)) : [1, 5, 13, 25],
      preferYsp: !!raw.preferYsp,
      openMode: raw.openMode === 'tab' ? 'tab' : 'popup', // popup (reuse window) | tab (reuse tab)
      autoLaunch: raw.autoLaunch !== false
    };
  } catch {
    return { currentNum: 1, favorites: [1, 5, 13, 25], preferYsp: false, openMode: 'popup', autoLaunch: true };
  }
}

const prefs = loadPrefs();
function savePrefs() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(prefs)); } catch {}
}

let activeFilter = 'all'; // all | fav | cctv | satellite
let searchQuery = '';
let selectedDateOffset = 0;
let dialBuffer = '';
let dialTimer = null;
let playerWindowRef = null;
let statusTimer = null;

const liveSummaryMap = new Map(); // code -> title string
const rowKeyRefs = new Map();     // num -> { chKey, starKey }

function currentChannel() {
  return CHANNELS.find(c => c.num === prefs.currentNum) || CHANNELS[0];
}

function setStatus(text) {
  clearTimeout(statusTimer);
  $('status-line').textContent = text;
  if (text) {
    statusTimer = setTimeout(() => {
      if ($('status-line').textContent === text) $('status-line').textContent = '';
    }, 4500);
  }
}

function isMobileViewport() {
  return window.matchMedia('(max-width: 768px)').matches || ('ontouchstart' in window && navigator.maxTouchPoints > 0);
}

function launchChannel(channel, explicitUserGesture = true) {
  const url = channelPlayUrl(channel, prefs.preferYsp);
  const usePopup = prefs.openMode === 'popup' && !isMobileViewport();
  try {
    if (usePopup) {
      const w = Math.min(1120, Math.max(760, Math.round(window.screen.availWidth * 0.62)));
      const h = Math.min(700, Math.max(500, Math.round(window.screen.availHeight * 0.72)));
      const left = Math.max(0, Math.round(window.screen.availWidth - w - 24));
      const top = Math.max(0, Math.round((window.screen.availHeight - h) / 2));
      const features = `width=${w},height=${h},left=${left},top=${top},resizable=yes,scrollbars=yes`;
      playerWindowRef = window.open(url, PLAYER_WIN_NAME, features);
    } else {
      playerWindowRef = window.open(url, PLAYER_WIN_NAME);
    }
    if (playerWindowRef && typeof playerWindowRef.focus === 'function') {
      playerWindowRef.focus();
      setStatus(`已在官方播放窗切换至 ${String(channel.num).padStart(2, '0')} ${channel.name}`);
    } else if (explicitUserGesture) {
      setStatus('浏览器拦截了弹出窗口，请允许弹窗或切换为“新标签页”模式后重试。');
    }
  } catch {
    setStatus('打开官方直播页失败，请点击“复制网址”在浏览器中直接打开。');
  }
}

// Primary & secondary stage Canvas keys
const watchKey = createKey({
  id: 'tv-watch-key',
  label: '立即观看 / 切台播放',
  icon: 'play',
  variant: 'primary'
}, () => launchChannel(currentChannel(), true));

const prevKey = createKey({
  id: 'tv-prev-key',
  label: '上一台',
  icon: 'prev',
  variant: 'subtle'
}, () => stepChannel(-1, prefs.autoLaunch));

const nextKey = createKey({
  id: 'tv-next-key',
  label: '下一台',
  icon: 'next',
  variant: 'subtle'
}, () => stepChannel(1, prefs.autoLaunch));

$('primary-controls').append(watchKey, prevKey, nextKey);

const favStageKey = createKey({
  id: 'tv-fav-key',
  label: '收藏频道',
  icon: 'star',
  variant: 'subtle'
}, () => toggleFavorite(prefs.currentNum));

const sourceKey = createKey({
  id: 'tv-source-key',
  label: '切换央视频备源',
  icon: 'swap',
  variant: 'subtle'
}, () => {
  const ch = currentChannel();
  if (ch.group !== 'cctv' || !ch.yspPid) return;
  prefs.preferYsp = !prefs.preferYsp;
  savePrefs();
  renderStage();
  setStatus(`已切换为：${channelSourceLabel(ch, prefs.preferYsp)}`);
});

const copyKey = createKey({
  id: 'tv-copy-key',
  label: '复制直播网址',
  icon: 'copy',
  variant: 'subtle'
}, async () => {
  const url = channelPlayUrl(currentChannel(), prefs.preferYsp);
  try {
    await navigator.clipboard.writeText(url);
    setStatus(`已复制官网直播链接：${url}`);
  } catch {
    setStatus(`官方网址：${url}`);
  }
});

$('secondary-controls').append(favStageKey, sourceKey, copyKey);

// Mode switcher chips
const modePopupKey = createKey({
  label: '复用小窗',
  variant: 'chip',
  className: 'wide',
  active: prefs.openMode === 'popup'
}, () => {
  prefs.openMode = 'popup';
  savePrefs();
  syncModeChips();
  setStatus('已设为“复用小窗”：桌面端切台将自动复用同一独立直播窗。');
});

const modeTabKey = createKey({
  label: '复用标签页',
  variant: 'chip',
  className: 'wide',
  active: prefs.openMode === 'tab'
}, () => {
  prefs.openMode = 'tab';
  savePrefs();
  syncModeChips();
  setStatus('已设为“复用标签页”：切台将在同一官方标签页打开。');
});

const autoLaunchKey = createKey({
  label: '点选即播',
  variant: 'chip',
  className: 'wide',
  active: prefs.autoLaunch
}, () => {
  prefs.autoLaunch = !prefs.autoLaunch;
  savePrefs();
  syncModeChips();
  setStatus(prefs.autoLaunch ? '点击频道时自动切台播放。' : '点击频道仅预览节目单，按“立即观看”再打开。');
});

$('mode-chips').append(modePopupKey, modeTabKey, autoLaunchKey);

function syncModeChips() {
  modePopupKey.update({ active: prefs.openMode === 'popup' });
  modeTabKey.update({ active: prefs.openMode === 'tab' });
  autoLaunchKey.update({
    active: prefs.autoLaunch,
    label: prefs.autoLaunch ? '点选即播:开' : '点选即播:关'
  });
}

// Numeric TV remote keypad (1-9, 0, backspace, confirm)
const keypadOrder = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'back', 'ok'];
for (const token of keypadOrder) {
  const k = createKey(
    token === 'back'
      ? { label: '', icon: 'backspace', ariaLabel: '退格', variant: 'num' }
      : token === 'ok'
      ? { label: '切台', icon: 'check', ariaLabel: '确认切台', variant: 'primary' }
      : { label: token, ariaLabel: `数字键 ${token}`, variant: 'num' },
    () => handleDial(token)
  );
  if (token === 'ok') k.style.height = '40px';
  $('remote-keypad').append(k);
}

function renderDial() {
  const box = $('dial-display');
  if (!dialBuffer) {
    box.hidden = true;
    box.textContent = '';
    return;
  }
  const num = Number(dialBuffer);
  const match = CHANNELS.find(c => c.num === num);
  box.hidden = false;
  box.textContent = match ? `CH ${dialBuffer.padStart(2, '0')} · ${match.name}` : `CH ${dialBuffer}（范围 1–${CHANNELS.length}）`;
}

function commitDial(launch = true) {
  clearTimeout(dialTimer);
  if (!dialBuffer) return;
  const num = Number(dialBuffer);
  dialBuffer = '';
  renderDial();
  const target = CHANNELS.find(c => c.num === num);
  if (target) {
    selectChannel(target.num, launch);
  } else {
    setStatus(`未找到 ${num} 号频道，请输入 1–${CHANNELS.length}。`);
  }
}

function handleDial(token) {
  if (token === 'back') {
    dialBuffer = dialBuffer.slice(0, -1);
    renderDial();
    clearTimeout(dialTimer);
    if (dialBuffer) dialTimer = setTimeout(() => commitDial(prefs.autoLaunch), 1800);
    return;
  }
  if (token === 'ok') {
    if (dialBuffer) commitDial(true);
    else launchChannel(currentChannel(), true);
    return;
  }
  if (dialBuffer.length >= 2) dialBuffer = '';
  dialBuffer += token;
  renderDial();
  clearTimeout(dialTimer);
  dialTimer = setTimeout(() => commitDial(prefs.autoLaunch), 1600);
}

// EPG date selector chips (-1, 0, +1)
const dateOffsets = [-1, 0, 1];
const dateChipRefs = new Map();
for (const off of dateOffsets) {
  const meta = dateTabMeta(off);
  const chip = createKey({
    label: meta.label,
    variant: 'chip',
    className: 'wide',
    active: off === selectedDateOffset
  }, () => {
    selectedDateOffset = off;
    for (const [o, ref] of dateChipRefs) ref.update({ active: o === off });
    loadCurrentEpg();
  });
  dateChipRefs.set(off, chip);
  $('epg-dates').append(chip);
}

// Filter chips (All, Favorites, CCTV, Satellite)
const filterDefs = [
  { id: 'all', label: '全部 41' },
  { id: 'fav', label: '收藏' },
  { id: 'cctv', label: '央视 20' },
  { id: 'satellite', label: '卫视 21' }
];
const filterChipRefs = new Map();
for (const f of filterDefs) {
  const chip = createKey({
    label: f.label,
    variant: 'chip',
    active: activeFilter === f.id
  }, () => {
    activeFilter = f.id;
    for (const [id, ref] of filterChipRefs) ref.update({ active: id === activeFilter });
    renderChannelList();
  });
  filterChipRefs.set(f.id, chip);
  $('filter-chips').append(chip);
}

function toggleFavorite(num) {
  const idx = prefs.favorites.indexOf(num);
  if (idx >= 0) prefs.favorites.splice(idx, 1);
  else prefs.favorites.push(num);
  savePrefs();
  const favCount = prefs.favorites.length;
  filterChipRefs.get('fav')?.update({ label: favCount ? `收藏 ${favCount}` : '收藏' });
  const ref = rowKeyRefs.get(num);
  if (ref) ref.starKey.update({ active: idx < 0, ariaLabel: (idx < 0 ? '取消收藏' : '收藏') + '频道' });
  renderStage();
  if (activeFilter === 'fav') renderChannelList();
}

function stepChannel(delta, shouldLaunch) {
  const list = filteredChannels();
  const pool = list.length ? list : CHANNELS;
  const idx = pool.findIndex(c => c.num === prefs.currentNum);
  const next = pool[(idx === -1 ? 0 : idx + delta + pool.length) % pool.length];
  selectChannel(next.num, shouldLaunch);
}

function filteredChannels() {
  const q = searchQuery.trim().toLowerCase();
  return CHANNELS.filter(ch => {
    if (activeFilter === 'fav' && !prefs.favorites.includes(ch.num)) return false;
    if (activeFilter === 'cctv' && ch.group !== 'cctv') return false;
    if (activeFilter === 'satellite' && ch.group !== 'satellite') return false;
    if (!q) return true;
    return ch.name.toLowerCase().includes(q)
      || ch.short.toLowerCase().includes(q)
      || String(ch.num) === q
      || String(ch.num).padStart(2, '0') === q;
  });
}

function renderChannelList() {
  const list = filteredChannels();
  const container = $('channel-list');
  container.replaceChildren();
  rowKeyRefs.clear();
  $('list-count').textContent = `显示 ${list.length} / ${CHANNELS.length} 台`;

  if (!list.length) {
    const empty = document.createElement('div');
    empty.className = 'tv-epg-empty';
    empty.textContent = activeFilter === 'fav' ? '还没有收藏频道，点击频道右侧星标即可收藏。' : '没有匹配的频道，换个关键词试试。';
    container.append(empty);
    return;
  }

  for (const ch of list) {
    const row = document.createElement('div');
    row.className = 'tv-channel-row';
    row.setAttribute('role', 'listitem');
    const isFav = prefs.favorites.includes(ch.num);
    const liveTitle = liveSummaryMap.get(ch.code);
    const chKey = createKey({
      label: ch.name,
      sub: liveTitle ? `直播中：${liveTitle}` : `${channelSourceLabel(ch, prefs.preferYsp)}`,
      badge: String(ch.num).padStart(2, '0'),
      accent: ch.accent,
      variant: 'channel',
      active: ch.num === prefs.currentNum,
      ariaLabel: `${ch.num} 号 ${ch.name}`
    }, () => selectChannel(ch.num, prefs.autoLaunch));

    const starKey = createKey({
      variant: 'star',
      active: isFav,
      ariaLabel: `${isFav ? '取消收藏' : '收藏'} ${ch.name}`
    }, () => toggleFavorite(ch.num));

    rowKeyRefs.set(ch.num, { chKey, starKey });
    row.append(chKey, starKey);
    container.append(row);
  }
}

function renderStage() {
  const ch = currentChannel();
  const isFav = prefs.favorites.includes(ch.num);
  $('stage-num').textContent = String(ch.num).padStart(2, '0');
  $('stage-num').style.background = ch.accent;
  $('stage-name').textContent = ch.name;
  $('stage-source').textContent = channelSourceLabel(ch, prefs.preferYsp);
  $('epg-heading').textContent = `${ch.name} · 官方节目单`;

  favStageKey.update({
    active: isFav,
    label: isFav ? '已收藏' : '收藏频道',
    ariaLabel: isFav ? `取消收藏 ${ch.name}` : `收藏 ${ch.name}`
  });

  const canSwitch = ch.group === 'cctv' && !!ch.yspPid;
  sourceKey.update({
    disabled: !canSwitch,
    active: canSwitch && prefs.preferYsp,
    label: canSwitch ? (prefs.preferYsp ? '切回央视网' : '切换央视频') : '央视频独源'
  });

  for (const [num, ref] of rowKeyRefs) {
    ref.chKey.update({ active: num === ch.num });
  }
}

let epgRequestToken = 0;
async function loadCurrentEpg() {
  const ch = currentChannel();
  const reqId = ++epgRequestToken;
  const dateKey = beijingDateKey(selectedDateOffset);
  $('epg-list').innerHTML = '<li class="tv-epg-empty">正在读取官方节目单…</li>';

  const [todayEpg, selectedEpg] = await Promise.all([
    fetchEpg(ch.code, beijingDateKey(0)),
    selectedDateOffset === 0 ? Promise.resolve(null) : fetchEpg(ch.code, dateKey)
  ]);

  if (reqId !== epgRequestToken) return;

  // Render live snapshot from today's EPG
  const snap = getLiveSnapshot(todayEpg);
  if (snap) {
    liveSummaryMap.set(ch.code, snap.title);
    const ref = rowKeyRefs.get(ch.num);
    if (ref) ref.chKey.update({ sub: `直播中：${snap.title}` });
    $('stage-program').textContent = snap.title;
    $('stage-window').textContent = snap.startText && snap.endText ? `${snap.startText} – ${snap.endText}` : '北京时间实时同步';
    $('stage-progress').style.width = `${Math.round(snap.progress * 100)}%`;
    $('stage-remain').textContent = snap.remainMin ? `本档剩余约 ${snap.remainMin} 分钟` : '';
    $('stage-next').textContent = snap.nextTitle ? `即将播出：${snap.nextTitle}` : '';
  } else {
    $('stage-program').textContent = '暂无官方实时节目名（可直接打开观看）';
    $('stage-window').textContent = '';
    $('stage-progress').style.width = '0%';
    $('stage-remain').textContent = '';
    $('stage-next').textContent = '';
  }

  // Render schedule list for selected date
  const viewEpg = selectedDateOffset === 0 ? todayEpg : selectedEpg;
  const listEl = $('epg-list');
  listEl.replaceChildren();
  if (!viewEpg || !viewEpg.programs.length) {
    const li = document.createElement('li');
    li.className = 'tv-epg-empty';
    li.textContent = '该日期暂无官方节目单数据。';
    listEl.append(li);
    return;
  }

  const nowSec = Math.floor(Date.now() / 1000);
  let activeLi = null;
  for (const p of viewEpg.programs) {
    const isNow = selectedDateOffset === 0 && p.start <= nowSec && nowSec < p.end;
    const li = document.createElement('li');
    li.className = `tv-epg-item${isNow ? ' is-now' : ''}`;
    const t = document.createElement('span');
    t.className = 'tv-epg-time';
    t.textContent = p.showTime || formatHHMM(p.start);
    const n = document.createElement('span');
    n.className = 'tv-epg-name';
    n.textContent = p.title;
    li.append(t, n);
    if (isNow) {
      const b = document.createElement('span');
      b.className = 'tv-epg-badge';
      b.textContent = '直播中';
      li.append(b);
      activeLi = li;
    }
    listEl.append(li);
  }
  if (activeLi) {
    listEl.scrollTop = Math.max(0, activeLi.offsetTop - listEl.offsetTop - 80);
  }
}

function selectChannel(num, shouldLaunch = false) {
  const target = CHANNELS.find(c => c.num === num);
  if (!target) return;
  prefs.currentNum = target.num;
  savePrefs();
  renderStage();
  loadCurrentEpg();
  if (shouldLaunch) {
    launchChannel(target, true);
  }
}

// Background gentle EPG warm-up for first batch of channels so the channel list shows live titles
async function warmUpChannelSummaries() {
  const today = beijingDateKey(0);
  const priority = [
    ...CHANNELS.filter(c => prefs.favorites.includes(c.num)),
    ...CHANNELS.slice(0, 14)
  ];
  const seen = new Set();
  for (const ch of priority) {
    if (seen.has(ch.code)) continue;
    seen.add(ch.code);
    const epg = await fetchEpg(ch.code, today);
    const snap = getLiveSnapshot(epg);
    if (snap && snap.title) {
      liveSummaryMap.set(ch.code, snap.title);
      const ref = rowKeyRefs.get(ch.num);
      if (ref) ref.chKey.update({ sub: `直播中：${snap.title}` });
    }
  }
}

// Search input
$('channel-search').addEventListener('input', e => {
  searchQuery = e.target.value || '';
  renderChannelList();
});

// Keyboard TV remote shortcuts (ignore when typing in search box)
window.addEventListener('keydown', e => {
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (/^[0-9]$/.test(e.key)) {
    e.preventDefault();
    handleDial(e.key);
  } else if (e.key === 'Backspace' && dialBuffer) {
    e.preventDefault();
    handleDial('back');
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    stepChannel(-1, false);
  } else if (e.key === 'ArrowDown') {
    e.preventDefault();
    stepChannel(1, false);
  } else if (e.key === 'Enter' && document.activeElement === document.body) {
    e.preventDefault();
    handleDial('ok');
  }
});

// Initial render
filterChipRefs.get('fav')?.update({ label: prefs.favorites.length ? `收藏 ${prefs.favorites.length}` : '收藏' });
syncModeChips();
renderStage();
renderChannelList();
loadCurrentEpg();
warmUpChannelSummaries();

// Periodically refresh live progress bar every 30s
setInterval(() => {
  if (!document.hidden && selectedDateOffset === 0) loadCurrentEpg();
}, 30000);
