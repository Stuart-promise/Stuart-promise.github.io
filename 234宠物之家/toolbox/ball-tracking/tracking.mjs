import {WIDTH, HEIGHT, createField, advance} from './motion.mjs?v=ball2';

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
let overlapSource = null;

function settings() {
  const targetCount = Number($('target-count').value);
  const count = Number($('count').value);
  const speed = Number($('speed').value);
  const duration = Number($('duration').value);
  return {count, speed, duration, targetCount, coefficient: Math.round(count * speed * duration / 220) * targetCount};
}

function practiceTargets(count, targetCount) {
  const choices = Array.from({length: count}, (_, i) => i);
  const targets = [];
  while (targets.length < targetCount) {
    targets.push(choices.splice(Math.floor(Math.random() * choices.length), 1)[0]);
  }
  return targets;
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
    button.dataset.number = i + 1;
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
      for (const i of round.targets) buttons[i].classList.remove('target');
      setStage('moving', '追踪中', round.targetCount === 2 ? '同时盯住刚才的两个黄球，停下后再选。' : '继续盯住刚才的黄球，停下后再选。');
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
      if (round.targetCount === 2) {
        setStage('choose', '选出两个黄球 · 0/2', '球已停稳。依次点出两个黄球，选满后揭晓。');
      } else {
        setStage('choose', '选出原来的黄球', '球已停稳。请选择一个球，每轮只能选一次。');
      }
      for (const button of buttons) {
        button.disabled = false;
        button.setAttribute('aria-pressed', 'false');
      }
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
  closeOverlap();
  setStage('starting', '准备场地', '正在准备本轮挑战…');
  $('settings').disabled = true;
  $('start').hidden = true;
  $('practice').hidden = true;
  $('retry-score').hidden = true;
  $('score').hidden = true;
  hideClock();
  try {
    let targets, runId = null;
    if (ranked) {
      const response = await account.request(api + 'start', {
        method: 'POST', timeoutMs: 10000,
        body: JSON.stringify({count: options.count, speed: options.speed, duration: options.duration, targetCount: options.targetCount})
      });
      targets = response?.targetIndices ?? [response?.targetIndex];
      if (!response?.runId || !Array.isArray(targets) || targets.length !== options.targetCount ||
          new Set(targets).size !== targets.length || targets.some(i => !Number.isInteger(i) || i < 0 || i >= options.count) ||
          response.coefficient !== options.coefficient) throw new Error('挑战配置无效');
      runId = response.runId;
    } else {
      targets = practiceTargets(options.count, options.targetCount);
    }
    round = {...options, runId, targets, keyboard, selected: []};
    drawField(options);
    $('coefficient').textContent = format(options.coefficient);
    for (const i of targets) buttons[i].classList.add('target');
    setStage('preview', options.targetCount === 2 ? '记住两个黄球' : '记住黄球', '3 秒后，所有球都会变成同色并开始运动。');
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
  if (!round?.runId || round.selected.length !== round.targetCount || arena.dataset.phase !== 'result') return;
  arena.dataset.phase = 'posting';
  $('settings').disabled = true;
  $('start').hidden = true;
  $('retry-score').hidden = true;
  $('message').textContent = '正在确认本轮成绩…';
  try {
    const result = await account.request(api + 'finish', {
      method: 'POST', timeoutMs: 10000,
      body: JSON.stringify({runId: round.runId, selectedIndices: round.selected})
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

function closeOverlap(restoreFocus = false) {
  if ($('overlap-picker').hidden) return;
  $('overlap-picker').hidden = true;
  $('overlap-options').replaceChildren();
  for (const button of buttons) button.classList.remove('candidate', 'inspect');
  if (restoreFocus) overlapSource?.focus({preventScroll: true});
  overlapSource = null;
}

function openOverlap(candidates, source) {
  closeOverlap();
  overlapSource = source;
  const directions = ['→ 右', '↘ 右下', '↓ 下', '↙ 左下', '← 左', '↖ 左上', '↑ 上', '↗ 右上'];
  for (const button of candidates) {
    const i = Number(button.dataset.index);
    const option = document.createElement('button');
    const sector = Math.round(Math.atan2(balls[i].dy, balls[i].dx) * 4 / Math.PI);
    const picked = round.selected.includes(i);
    option.type = 'button';
    option.dataset.index = i;
    option.textContent = (i + 1) + ' 号 · ' + directions[(sector + 8) % 8] + (picked ? '（已选）' : '');
    option.disabled = picked;
    button.classList.add('candidate');
    const inspect = () => {
      for (const candidate of candidates) candidate.classList.toggle('inspect', candidate === button);
    };
    option.addEventListener('focus', inspect);
    option.addEventListener('pointerenter', inspect);
    option.addEventListener('click', () => selectBall(i, true));
    $('overlap-options').append(option);
  }
  $('overlap-picker').hidden = false;
  $('overlap-options').querySelector('button:not(:disabled)').focus({preventScroll: true});
  $('overlap-picker').scrollIntoView({block: 'nearest'});
}

function choose(event) {
  if (arena.dataset.phase !== 'choose' || !round) return;
  const button = event.target.closest('.ball');
  // Keyboard activation identifies a particular button. Pointer hits may cover several circles.
  if (event.detail > 0) {
    const hits = buttons.filter(candidate => {
      const rect = candidate.getBoundingClientRect();
      const x = event.clientX - (rect.left + rect.width / 2);
      const y = event.clientY - (rect.top + rect.height / 2);
      return Math.hypot(x, y) <= rect.width / 2 + 2;
    });
    if (hits.length > 1) return openOverlap(hits, button || hits[0]);
    if (hits.length === 1) return selectBall(Number(hits[0].dataset.index));
    closeOverlap();
  } else if (button) {
    selectBall(Number(button.dataset.index), true);
  }
}

function selectBall(index, keyboard = false) {
  if (arena.dataset.phase !== 'choose') return;
  closeOverlap();
  if (round.selected.includes(index)) {
    $('message').textContent = '这个球已经选过，请点另一个球。';
    return;
  }
  round.selected.push(index);
  const chosen = buttons[index];
  chosen.classList.add('picked');
  chosen.setAttribute('aria-pressed', 'true');
  if (round.selected.length < round.targetCount) {
    setStage('choose', '再选一个黄球 · 1/2', '圆环标出你的第一个选择。再选一个球即可揭晓。');
    if (keyboard) chosen.focus({preventScroll: true});
    return;
  }
  for (const button of buttons) button.disabled = true;
  for (const i of round.targets) buttons[i].classList.add('target');
  const matches = round.selected.filter(i => round.targets.includes(i)).length;
  for (const i of round.selected) {
    if (round.targets.includes(i)) continue;
    buttons[i].classList.add('wrong-choice');
    buttons[i].textContent = '×';
  }
  const correct = matches === round.targetCount;
  const title = round.targetCount === 1 ? (correct ? '找对了！' : '这次选错了') :
    (correct ? '两个都找对了！' : '找对了 ' + matches + ' / 2 个');
  setStage('result', title, correct ? '黄色球已标出。' : '黄色标出原来的球，× 是选错的球。');
  if (round.runId) submit();
  else enableNextRound();
  if (keyboard || round.keyboard) $('stage').focus({preventScroll: true});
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
      for (const value of [entry.rank, entry.nickname, entry.targetCount === 2 ? '双球' : '单球', format(entry.coefficient)]) {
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
$('overlap-cancel').addEventListener('click', () => closeOverlap(true));
$('overlap-picker').addEventListener('keydown', event => {
  if (event.key === 'Escape') closeOverlap(true);
});
$('stage').tabIndex = -1;
document.addEventListener('visibilitychange', resumeClock);
window.addEventListener('pageshow', event => { if (event.persisted) { resumeClock(); loadRanks(); } });
window.addEventListener('pet-account-session', updateAccount);
