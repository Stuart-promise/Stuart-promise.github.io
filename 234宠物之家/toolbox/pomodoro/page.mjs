import { createKey } from './keys.mjs';
import { createMoodistMixer } from './mixer.mjs';

const $ = id => document.getElementById(id);
const key = 'pet234.pomodoro.1';
const labels = ['专注', '短休息', '长休息'];
const settings = [...$('settings').querySelectorAll('input')];
const day = () => new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);

let state = { mode: 0, mins: [25, 5, 15], left: 1500000, until: 0, task: '', chime: true, date: day(), log: [] };
let audio;

// Mount Canvas virtual keys for Pomodoro modes & controls
const modeKeys = labels.map((label, i) => {
  const k = createKey({ label, variant: 'mode', active: i === 0 }, () => {
    if (i !== state.mode && (!state.until || confirm('切换将结束当前计时，不计入记录。继续吗？'))) {
      select(i);
    }
  });
  $('modes').append(k);
  return k;
});

const startKey = createKey({ id: 'start', label: '开始专注', icon: 'play', variant: 'primary' }, onStartToggle);
const resetKey = createKey({ id: 'reset', label: '重置', icon: 'reset', variant: 'subtle' }, () => select(state.mode));
const skipKey = createKey({ id: 'skip', label: '跳过', icon: 'skip', variant: 'subtle' }, () => select(state.mode ? 0 : 1, '已跳过，不计入记录。'));
$('timer-actions').append(startKey, resetKey, skipKey);

// Mount Moodist ambient sound mixer
const mixer = createMoodistMixer();

function read() {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (data && Array.isArray(data.log)) state = data;
  } catch {}
}

function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    $('notice').textContent = '仅本次页面可用，浏览器未允许本地存储。';
  }
}

function ring() {
  if (!audio || !state.chime) return;
  try {
    for (const [i, hz] of [523, 659, 784].entries()) {
      const a = audio.createOscillator(), gain = audio.createGain(), t = audio.currentTime + i * .17;
      a.frequency.value = hz;
      gain.gain.setValueAtTime(.12, t);
      gain.gain.exponentialRampToValueAtTime(.001, t + .45);
      a.connect(gain).connect(audio.destination);
      a.start(t);
      a.stop(t + .46);
    }
  } catch {}
}

function update() {
  modeKeys.forEach((k, i) => k.update({ active: state.mode === i }));
  settings.forEach((el, i) => {
    el.value = state.mins[i];
    el.disabled = !!state.until || state.left !== state.mins[state.mode] * 60000;
  });
  $('task').value = state.task;
  $('chime').checked = state.chime;

  const isRunning = !!state.until;
  const startLabel = isRunning ? '暂停' : state.left !== state.mins[state.mode] * 60000 ? '继续' : '开始' + labels[state.mode];
  startKey.update({
    label: startLabel,
    icon: isRunning ? 'pause' : 'play',
    variant: isRunning ? 'rust' : 'primary'
  });

  $('ring').style.setProperty('--tone', state.mode ? '#26795f' : '#c05035');
  $('total').textContent = state.log.length + ' 轮 · ' + state.log.reduce((n, r) => n + r.min, 0) + ' 分钟';
  $('log').replaceChildren();
  for (const r of [...state.log].reverse()) {
    const p = document.createElement('p');
    p.textContent = r.at + '　' + (r.task || '自主学习') + ' · ' + r.min + ' 分钟';
    $('log').append(p);
  }
  $('round').textContent = state.mode ? '休息一下' : '本组第 ' + (state.log.length % 4 + 1) + ' / 4 轮';
  mixer.syncFocusState({ running: isRunning, mode: state.mode });
  display();
}

function display() {
  const left = state.until ? Math.max(0, state.until - Date.now()) : state.left;
  const t = Math.ceil(left / 1000);
  const text = String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
  $('phase').textContent = state.mode ? labels[state.mode] : state.task || '专注学习';
  $('time').textContent = text;
  document.title = text + ' · ' + labels[state.mode] + ' · 学习番茄钟';
  $('ring').style.setProperty('--angle', Math.min(360, 360 * left / (state.mins[state.mode] * 60000)) + 'deg');
}

function select(i, message = '') {
  state.mode = i;
  state.left = state.mins[i] * 60000;
  state.until = 0;
  $('notice').textContent = message;
  save();
  update();
}

function tick() {
  if (state.date !== day()) { state.date = day(); state.log = []; save(); update(); }
  if (state.until && state.until <= Date.now()) {
    const old = state.mode;
    if (!old && new Date(state.until + 28800000).toISOString().slice(0, 10) === day()) {
      state.log.push({ task: state.task, min: state.mins[0], at: new Date(state.until + 28800000).toISOString().slice(11, 16) });
    }
    ring();
    select(old ? 0 : state.log.length && state.log.length % 4 === 0 ? 2 : 1, old ? '休息结束，准备下一轮。' : '这一轮完成了，起来活动一下吧。');
    return;
  }
  display();
}

function onStartToggle() {
  if (state.until && state.until <= Date.now()) { tick(); return; }
  if (state.until) {
    state.left = Math.max(1, state.until - Date.now());
    state.until = 0;
  } else {
    try {
      audio ??= new (window.AudioContext || window.webkitAudioContext)();
      audio.resume().catch(() => {});
    } catch {}
    state.until = Date.now() + state.left;
  }
  $('notice').textContent = '';
  save();
  update();
}

settings.forEach((el, i) => el.onchange = () => {
  if (!el.value || !el.checkValidity()) { el.value = state.mins[i]; return; }
  state.mins[i] = Number(el.value);
  state.left = state.mins[state.mode] * 60000;
  save();
  display();
});
$('chime').onchange = () => { state.chime = $('chime').checked; save(); };
$('task').oninput = () => { state.task = $('task').value; save(); display(); };
window.addEventListener('storage', e => { if (e.key === key) { read(); update(); tick(); } });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { read(); update(); tick(); } });

read();
update();
tick();
setInterval(tick, 300);
