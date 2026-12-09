const $ = id => document.getElementById(id);
const account = window.PetAccount;
const api = '/v1/win-lose/';
const MAX_MISTAKES = 3;
const PROMPT_COUNT = 500;
const HANDS = [
  {name: '石头', icon: '#rps-rock'},
  {name: '剪刀', icon: '#rps-scissors'},
  {name: '布', icon: '#rps-paper'}
];
const GOALS = [
  {key: 'lose', name: '要输', sub: '让系统输'},
  {key: 'win', name: '要赢', sub: '让系统赢'}
];
const signedIn = () => Boolean(account?.session);
const formatSec = ms => (Math.max(0, ms) / 1000).toFixed(2);
const choiceButtons = [...document.querySelectorAll('#choices .choice')];

let phase = 'idle';
let round = null;
let frame = 0;
let rankRequest = 0;

export function limitMs(correct) {
  if (correct <= 10) return 5000 - correct * 200;
  if (correct <= 20) return 3000 - (correct - 10) * 120;
  return Math.max(1000, 1800 - (correct - 20) * 50);
}

export function expectedChoice(prompt) {
  const hand = Math.floor(prompt / 2);
  const goal = prompt % 2;
  // System perspective: goal=1 (win) -> hand beats (hand+1)%3; goal=0 (lose) -> hand loses to (hand+2)%3.
  return (hand + (goal === 1 ? 1 : 2)) % 3;
}

function randomPrompts() {
  return Array.from({length: PROMPT_COUNT}, () => Math.floor(Math.random() * 6));
}

function validPrompts(prompts) {
  return Array.isArray(prompts) && prompts.length === PROMPT_COUNT &&
    prompts.every(p => Number.isInteger(p) && p >= 0 && p < 6);
}

function setButtonsEnabled(enabled) {
  for (const button of choiceButtons) button.disabled = !enabled;
}

function clearButtonStates() {
  for (const button of choiceButtons) button.classList.remove('correct', 'wrong', 'reveal');
}

function updateMistakeDots(count) {
  const dots = $('mistake-dots').children;
  for (let i = 0; i < dots.length; i++) dots[i].classList.toggle('used', i < count);
}

function updateAccount() {
  $('login').hidden = signedIn();
  if (phase === 'idle') {
    $('mode').textContent = signedIn() ? '排名挑战' : '游客练习';
    $('prompt-note').textContent = signedIn() ?
      '例：系统出石头且要求输，选布；系统出剪刀且要求赢，选布。完成后公开昵称和最高轮数。' :
      '例：系统出石头且要求输，选布；系统出剪刀且要求赢，选布。游客可练习，登录挑战可上榜。';
  }
}

function renderPrompt(prompt, roundIndex, limit) {
  const hand = HANDS[Math.floor(prompt / 2)];
  const goal = GOALS[prompt % 2];
  $('round-label').textContent = '第 ' + (roundIndex + 1) + ' 轮 · 限时 ' + formatSec(limit) + ' 秒';
  $('system-icon').querySelector('use').setAttribute('href', hand.icon);
  $('system-hand').textContent = hand.name;
  $('goal-badge').dataset.goal = goal.key;
  $('goal-name').textContent = goal.name;
  $('goal-sub').textContent = goal.sub;
  $('timer').textContent = formatSec(limit);
  $('time-bar').style.transform = 'scaleX(1)';
  $('time-bar').classList.remove('urgent');
}

function resetChallenge() {
  phase = 'idle';
  cancelAnimationFrame(frame);
  if (round?.flashTimer) clearTimeout(round.flashTimer);
  round = null;
  clearButtonStates();
  setButtonsEnabled(false);
  $('arena').dataset.phase = 'idle';
  $('score').textContent = '0';
  $('mistakes').textContent = '0';
  $('timer').textContent = '5.00';
  $('time-bar').style.transform = 'scaleX(1)';
  $('time-bar').classList.remove('urgent');
  $('feedback').textContent = '';
  $('feedback').className = '';
  $('hint').textContent = '';
  updateMistakeDots(0);
  renderPrompt(0, 0, 5000);
  $('restart').hidden = true;
  $('end-round').hidden = true;
  $('practice').hidden = true;
  $('retry-score').hidden = true;
  $('round-detail').hidden = true;
  $('cover').hidden = false;
  $('start').textContent = '开始训练';
  $('start').disabled = false;
  $('prompt-title').textContent = '准备开始';
  updateAccount();
}

function explain(prompt) {
  const hand = HANDS[Math.floor(prompt / 2)].name;
  const goal = GOALS[prompt % 2];
  const answer = HANDS[expectedChoice(prompt)].name;
  return '系统出' + hand + '（' + goal.sub + '），应选' + answer;
}

function tick(now) {
  frame = 0;
  if (phase !== 'active' || !round) return;
  const elapsed = Math.max(0, now - round.questionStartedAt);
  const remaining = Math.max(0, round.currentLimitMs - elapsed);
  const ratio = Math.max(0, remaining / round.currentLimitMs);
  $('timer').textContent = formatSec(remaining);
  $('time-bar').style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
  $('time-bar').classList.toggle('urgent', remaining <= Math.min(1200, round.currentLimitMs * 0.35));
  if (remaining <= 0) {
    handleAnswer(null, now);
    return;
  }
  frame = requestAnimationFrame(tick);
}

function showQuestion() {
  if (!round) return;
  clearButtonStates();
  $('feedback').textContent = '';
  $('feedback').className = '';
  round.currentLimitMs = limitMs(round.score);
  renderPrompt(round.prompts[round.index], round.index, round.currentLimitMs);
  setButtonsEnabled(true);
  round.questionStartedAt = performance.now();
  phase = 'active';
  $('arena').dataset.phase = 'active';
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(tick);
}

function handleAnswer(choice, now = performance.now()) {
  if (phase !== 'active' || !round) return;
  phase = 'flash';
  $('arena').dataset.phase = 'flash';
  cancelAnimationFrame(frame);
  setButtonsEnabled(false);

  const rawElapsed = Math.round(now - round.questionStartedAt);
  const elapsedMs = choice === null ?
    Math.min(round.currentLimitMs + 500, Math.max(round.currentLimitMs, rawElapsed)) :
    Math.max(1, Math.min(round.currentLimitMs, rawElapsed));
  round.answers.push({choice, elapsedMs});

  const prompt = round.prompts[round.index];
  const expected = expectedChoice(prompt);
  const correct = choice === expected;
  const feedback = $('feedback');

  if (correct) {
    round.score += 1;
    $('score').textContent = String(round.score);
    choiceButtons[choice].classList.add('correct');
    feedback.textContent = '✓ 答对！' + explain(prompt);
    feedback.className = 'ok';
  } else {
    round.mistakes += 1;
    $('mistakes').textContent = String(round.mistakes);
    updateMistakeDots(round.mistakes);
    if (choice !== null) choiceButtons[choice].classList.add('wrong');
    choiceButtons[expected].classList.add('reveal');
    feedback.textContent = (choice === null ? '✗ 超时！' : '✗ 选错！') + explain(prompt);
    feedback.className = 'bad';
  }

  const done = round.mistakes >= MAX_MISTAKES || round.index + 1 >= round.prompts.length;
  if (done) {
    round.totalElapsedMs = Math.max(1, Math.round(now - round.startedAt));
    round.flashTimer = setTimeout(() => finish(), 550);
    return;
  }
  round.index += 1;
  round.flashTimer = setTimeout(showQuestion, correct ? 240 : 620);
}

function startRun(prompts, id) {
  requestAnimationFrame(() => {
    if (document.hidden && id) {
      startFailed('页面已切换，请回到本页重新开始。');
      return;
    }
    $('score').textContent = '0';
    $('mistakes').textContent = '0';
    updateMistakeDots(0);
    $('mode').textContent = id ? '排名挑战' : (signedIn() ? '本机练习' : '游客练习');
    $('restart').hidden = false;
    $('end-round').hidden = false;
    $('cover').hidden = true;
    const challenge = $('arena').closest('.challenge');
    const bounds = challenge.getBoundingClientRect();
    if (bounds.top < 0 || bounds.bottom > innerHeight) challenge.scrollIntoView({block: 'start'});
    round = {
      id, prompts, index: 0, score: 0, mistakes: 0, answers: [],
      startedAt: performance.now(), questionStartedAt: 0, currentLimitMs: 5000,
      totalElapsedMs: 0, flashTimer: 0
    };
    showQuestion();
  });
}

function startFailed(message) {
  phase = 'idle';
  $('prompt-title').textContent = '本轮尚未开始';
  $('prompt-note').textContent = message;
  $('start').textContent = '重试开始';
  $('start').disabled = false;
  $('practice').hidden = false;
}

async function begin(practice = false) {
  if (phase === 'starting' || phase === 'posting') return;
  resetChallenge();
  phase = 'starting';
  $('start').disabled = true;
  $('prompt-title').textContent = '准备题目';
  $('prompt-note').textContent = '题目出现后立即开始倒计时。';
  if (!signedIn() || practice) {
    startRun(randomPrompts(), null);
    return;
  }
  try {
    const result = await account.request(api + 'start', {method: 'POST', timeoutMs: 10000});
    if (!result?.runId || !validPrompts(result.prompts)) throw new Error('挑战题目无效');
    startRun(result.prompts, result.runId);
  } catch (error) {
    startFailed(error.status ? error.message : '未能取得排名挑战题目。可以重试，或先在本机练习。');
  }
}

async function submitScore() {
  if (phase !== 'finished' || !round?.id) return;
  phase = 'posting';
  $('start').disabled = true;
  $('retry-score').hidden = true;
  $('prompt-note').textContent = '正在提交本轮成绩…';
  try {
    const result = await account.request(api + 'finish', {
      method: 'POST', timeoutMs: 10000,
      body: JSON.stringify({
        runId: round.id,
        answers: round.answers,
        totalElapsedMs: round.totalElapsedMs
      })
    });
    $('prompt-note').textContent = result.score >= 1 ? '成绩已提交' : '本轮通过 0 轮，需至少答对 1 轮才可上榜。';
    if (Number.isInteger(result.bestScore) && Number.isInteger(result.rank)) {
      $('round-detail').textContent = '个人最高 ' + result.bestScore + ' 轮 · 全站第 ' + result.rank + ' 名';
      $('round-detail').hidden = false;
    }
    if (result.score >= 1) loadRanks();
  } catch (error) {
    const retryable = !error.identityChanged && (!error.status || error.status >= 500 || [408, 429].includes(error.status));
    $('prompt-note').textContent = error.status || error.identityChanged ? error.message :
      '未收到服务器确认，可以重试提交本轮成绩。';
    $('retry-score').hidden = !retryable;
  } finally {
    phase = 'finished';
    $('start').disabled = false;
  }
}

function finish() {
  if (!round) return;
  phase = 'finished';
  $('arena').dataset.phase = 'finished';
  cancelAnimationFrame(frame);
  setButtonsEnabled(false);
  $('restart').hidden = true;
  $('end-round').hidden = true;
  $('prompt-title').textContent = '共通过 ' + round.score + ' 轮';
  $('prompt-note').textContent = signedIn() ? '本机练习已完成。' : '游客练习已完成。登录后再挑战即可上榜。';
  $('start').textContent = '再来一局';
  $('start').disabled = false;
  $('cover').hidden = false;
  if (round.id) submitScore();
}

async function loadRanks() {
  const request = ++rankRequest;
  $('refresh').disabled = true;
  $('ranking-status').textContent = '正在读取排行榜…';
  try {
    const result = await account.request(api + 'leaderboard', {anonymous: true, timeoutMs: 10000});
    if (request !== rankRequest) return;
    if (!Array.isArray(result.entries)) throw new Error('榜单格式不正确');
    const fragment = document.createDocumentFragment();
    for (const entry of result.entries) {
      const row = document.createElement('tr');
      for (const value of [entry.rank, entry.nickname, entry.score + ' 轮']) {
        const cell = document.createElement('td');
        cell.textContent = value;
        row.append(cell);
      }
      fragment.append(row);
    }
    $('ranking-rows').replaceChildren(fragment);
    $('table-wrap').hidden = !result.entries.length;
    $('ranking-status').textContent = result.entries.length ? '' : '目前还没有成绩，登录并完成挑战即可上榜。';
  } catch {
    if (request !== rankRequest) return;
    $('ranking-status').textContent = $('table-wrap').hidden ?
      '暂时无法读取排行榜，请点击刷新重试。' : '暂时未能更新，以下为上次读取的成绩。';
  } finally {
    if (request === rankRequest) $('refresh').disabled = false;
  }
}

$('choices').addEventListener('click', event => {
  const button = event.target.closest('.choice');
  if (!button || phase !== 'active') return;
  handleAnswer(Number(button.dataset.choice));
});

document.addEventListener('keydown', event => {
  if (phase !== 'active' || event.altKey || event.ctrlKey || event.metaKey) return;
  const map = {'1': 0, ArrowLeft: 0, '2': 1, ArrowDown: 1, '3': 2, ArrowRight: 2};
  if (!Object.hasOwn(map, event.key)) return;
  event.preventDefault();
  handleAnswer(map[event.key]);
});

$('start').addEventListener('click', () => begin(false));
$('practice').addEventListener('click', () => begin(true));
$('retry-score').addEventListener('click', submitScore);
$('end-round').addEventListener('click', resetChallenge);
$('restart').addEventListener('click', () => begin(Boolean(round && !round.id)));
$('refresh').addEventListener('click', loadRanks);
window.addEventListener('pet-account-session', updateAccount);
window.addEventListener('pageshow', event => { if (event.persisted) loadRanks(); });
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && phase === 'active' && round) {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(tick);
  }
});

resetChallenge();
loadRanks();
