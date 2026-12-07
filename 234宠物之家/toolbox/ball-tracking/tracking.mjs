import {WIDTH, HEIGHT, createField, advance} from './motion.mjs?v=ball1';

const $ = id => document.getElementById(id);
const api = '/v1/ball-tracking/';
const account = window.PetAccount;
const arena = $('arena');
const format = n => (n / 100).toFixed(2) + '×';
const signedIn = () => Boolean(account?.session);
let round = null;
let balls = [];
let buttons = [];
let elapsed = 0;
let previousFrame = null;
let frame = 0;
let rankingRequest = 0;

function settings() {
  const count = Number($('count').value);
  const speed = Number($('speed').value);
  const duration = Number($('duration').value);
  return {count, speed, duration, coefficient: Math.round(count * speed * duration / 220)};
}

function positionBalls() {
  balls.forEach((ball, i) => {
    buttons[i].style.left = (100 * ball.x / WIDTH) + '%';
    buttons[i].style.top = (100 * ball.y / HEIGHT) + '%';
  });
}

function drawField(options) {
  balls = createField(options.count, options.speed);
  buttons = balls.map((_, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'ball';
    button.disabled = true;
    button.dataset.index = i;
    button.setAttribute('aria-label', '球 ' + (i + 1));
    return button;
  });
  arena.replaceChildren(...buttons);
  positionBalls();
}

function setStage(phase, title, message) {
  arena.dataset.phase = phase;
  $('stage').textContent = title;
  $('message').textContent = message;
}

function showSettings() {
  const options = settings();
  $('coefficient').textContent = format(options.coefficient);
  if (arena.dataset.phase === 'idle') drawField(options);
}

function idleMessage() {
  return signedIn() ? '登录挑战答对后，会公开昵称和最高难度系数。' : '游客可直接练习。登录挑战答对后，可参加全站排行。';
}

function hideClock() {
  $('remaining').textContent = '';
}

function updateClock(seconds) {
  const text = Math.ceil(Math.max(0, seconds)) + ' 秒';
  if ($('remaining').textContent !== text) $('remaining').textContent = text;
}

function tick(now) {
  frame = 0;
  if (document.hidden || !round) return;
  // Hidden tabs never consume the preview or motion countdown. A stalled frame
  // does not let the simulation jump through positions the player never saw.
  const delta = previousFrame === null ? 0 : Math.min(.12, Math.max(0, (now - previousFrame) / 1000));
  previousFrame = now;
  if (arena.dataset.phase === 'preview') {
    elapsed += delta;
    updateClock(3 - elapsed);
    if (elapsed >= 3) {
      buttons[round.target].classList.remove('target');
      setStage('moving', '追踪中', '继续盯住刚才的黄球，停下后再选。');
      elapsed = 0;
      updateClock(round.duration);
    }
  } else if (arena.dataset.phase === 'moving') {
    const step = Math.min(delta, round.duration - elapsed);
    advance(balls, elapsed, step);
    elapsed += step;
    positionBalls();
    updateClock(round.duration - elapsed);
    if (elapsed >= round.duration) {
      hideClock();
      setStage('choose', '选出原来的黄球', '球已停稳。请选择一个球，每轮只能选一次。');
      for (const button of buttons) button.disabled = false;
      if (round.keyboard) buttons[0].focus({preventScroll: true});
      return;
    }
  } else {
    return;
  }
  frame = requestAnimationFrame(tick);
}

function resumeClock() {
  if (!['preview','moving'].includes(arena.dataset.phase)) return;
  cancelAnimationFrame(frame);
  previousFrame = null;
  if (!document.hidden) frame = requestAnimationFrame(tick);
}

async function begin(keyboard, practice = false) {
  if (!['idle','result'].includes(arena.dataset.phase)) return;
  const options = settings();
  const ranked = signedIn() && !practice;
  round = null;
  setStage('starting', '准备场地', '正在准备本轮挑战…');
  $('settings').disabled = true;
  $('start').hidden = true;
  $('practice').hidden = true;
  $('retry-score').hidden = true;
  $('score').hidden = true;
  hideClock();
  try {
    let target, runId = null;
    if (ranked) {
      const response = await account.request(api + 'start', {
        method: 'POST', timeoutMs: 10000,
        body: JSON.stringify({count: options.count, speed: options.speed, duration: options.duration})
      });
      if (!response?.runId || !Number.isInteger(response.targetIndex) || response.targetIndex < 0 ||
          response.targetIndex >= options.count || response.coefficient !== options.coefficient) throw new Error('挑战配置无效');
      runId = response.runId;
      target = response.targetIndex;
    } else {
      target = Math.floor(Math.random() * options.count);
    }
    round = {...options, runId, target, keyboard, selected: null};
    drawField(options);
    $('coefficient').textContent = format(options.coefficient);
    buttons[target].classList.add('target');
    setStage('preview', '记住黄球', '记住黄色球的位置。3 秒后，所有球都会变成同色并开始运动。');
    elapsed = 0;
    updateClock(3);
    const panel = $('run-panel');
    const bounds = panel.getBoundingClientRect();
    if (bounds.top < 0 || bounds.bottom > innerHeight) panel.scrollIntoView({block: 'start'});
    resumeClock();
  } catch (error) {
    setStage('idle', '暂时无法开局', error.status ? error.message : '未能取得挑战，可以重试或先在本机练习。');
    $('settings').disabled = false;
    $('start').textContent = '重试开始';
    $('start').hidden = false;
    $('practice').hidden = false;
    showSettings();
  }
}

function enableNextRound() {
  $('settings').disabled = false;
  $('start').textContent = '再来一局';
  $('start').hidden = false;
}

async function submit() {
  if (!round?.runId || round.selected === null || arena.dataset.phase !== 'result') return;
  arena.dataset.phase = 'posting';
  $('settings').disabled = true;
  $('start').hidden = true;
  $('retry-score').hidden = true;
  $('message').textContent = '正在确认本轮成绩…';
  try {
    const result = await account.request(api + 'finish', {
      method: 'POST', timeoutMs: 10000,
      body: JSON.stringify({runId: round.runId, selectedIndex: round.selected})
    });
    $('message').textContent = result.correct ? '本轮挑战已计入排名。' : '黄色标出原来的球，本轮未上榜。';
    if (Number.isInteger(result.bestCoefficient) && Number.isInteger(result.rank)) {
      $('score').textContent = '个人最高 ' + format(result.bestCoefficient) + ' · 全站第 ' + result.rank + ' 名';
      $('score').hidden = false;
    }
    if (result.correct) loadRanks();
  } catch (error) {
    const retry = !error.identityChanged && (!error.status || error.status >= 500 || [408,429].includes(error.status));
    $('message').textContent = error.status || error.identityChanged ? error.message : '未收到服务器确认，可以重试提交本轮选择。';
    $('retry-score').hidden = !retry;
  } finally {
    arena.dataset.phase = 'result';
    enableNextRound();
  }
}

function choose(event) {
  const button = event.target.closest('.ball');
  if (arena.dataset.phase !== 'choose' || !button || !round) return;
  const index = Number(button.dataset.index);
  round.selected = index;
  const correct = index === round.target;
  for (const b of buttons) b.disabled = true;
  buttons[round.target].classList.add('target');
  if (!correct) {
    button.classList.add('wrong-choice');
    button.textContent = '×';
  }
  setStage('result', correct ? '找对了！' : '这次选错了', correct ? '黄色球已标出。' : '黄色标出原来的球，× 是你的选择。');
  if (round.runId) submit();
  else enableNextRound();
  if (round.keyboard) $('stage').focus({preventScroll: true});
}

async function loadRanks() {
  const request = ++rankingRequest;
  $('refresh').disabled = true;
  $('ranking-status').textContent = '正在读取排行榜…';
  try {
    const result = await account.request(api + 'leaderboard', {anonymous: true, timeoutMs: 10000});
    if (request !== rankingRequest) return;
    if (!Array.isArray(result.entries)) throw new Error('榜单格式不正确');
    const fragment = document.createDocumentFragment();
    for (const entry of result.entries) {
      const row = document.createElement('tr');
      for (const value of [entry.rank, entry.nickname, format(entry.coefficient)]) {
        const cell = document.createElement('td');
        cell.textContent = value;
        row.append(cell);
      }
      fragment.append(row);
    }
    $('ranking-rows').replaceChildren(fragment);
    $('table-wrap').hidden = !result.entries.length;
    $('ranking-status').textContent = result.entries.length ? '' : '目前还没有成绩，登录并找对黄球即可上榜。';
  } catch {
    if (request !== rankingRequest) return;
    $('ranking-status').textContent = $('table-wrap').hidden ? '暂时无法读取排行榜，请点击刷新重试。' : '暂时未能更新，以下为上次读取的成绩。';
  } finally {
    if (request === rankingRequest) $('refresh').disabled = false;
  }
}

function updateAccount() {
  $('login').hidden = signedIn();
  if (arena.dataset.phase === 'idle') $('message').textContent = idleMessage();
}

showSettings();
updateAccount();
loadRanks();
$('settings').addEventListener('change', showSettings);
$('start').addEventListener('click', event => begin(event.detail === 0));
$('practice').addEventListener('click', event => begin(event.detail === 0, true));
$('retry-score').addEventListener('click', submit);
$('refresh').addEventListener('click', loadRanks);
arena.addEventListener('click', choose);
$('stage').tabIndex = -1;
document.addEventListener('visibilitychange', resumeClock);
window.addEventListener('pageshow', event => { if (event.persisted) { resumeClock(); loadRanks(); } });
window.addEventListener('pet-account-session', updateAccount);
