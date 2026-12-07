const $ = id => document.getElementById(id);
const account = window.PetAccount;
const api = '/v1/number-grid/';
const size = 36;
const cells = [];
const seconds = ms => (ms / 1000).toFixed(3);
const signedIn = () => Boolean(account?.session);
let phase = 'idle';
let round = null;
let animation = 0;
let lastClockUpdate = 0;
let missedCell = null;
let missTimer = 0;
let loadingRanks = false;
let refreshAgain = false;

function updateAccount() {
  $('login').hidden = signedIn();
  if (phase === 'idle') {
    $('mode').textContent = signedIn() ? '排名挑战' : '游客练习';
    $('prompt-note').textContent = signedIn() ? '方格出现时开始计时。完成后将公开昵称和个人最快用时。' :
      '方格出现时开始计时。游客可练习，登录挑战可上榜。';
  }
}

function makeCells() {
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < size; i++) {
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'cell';
    cell.disabled = true;
    cell.tabIndex = -1;
    cell.dataset.position = i;
    fragment.append(cell);
    cells.push(cell);
  }
  $('board').append(fragment);
}

function shuffle() {
  const board = Array.from({length: size}, (_, index) => index + 1);
  for (let i = size - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [board[i], board[j]] = [board[j], board[i]];
  }
  return board;
}

function validBoard(board) {
  return Array.isArray(board) && board.length === size && new Set(board).size === size &&
    board.every(n => Number.isInteger(n) && n >= 1 && n <= size);
}

function clearMiss() {
  clearTimeout(missTimer);
  missedCell?.classList.remove('missed');
  missedCell = null;
  $('hint').textContent = '';
}

function paintBoard(board) {
  for (const [i, cell] of cells.entries()) {
    cell.textContent = board ? board[i] : '';
    cell.className = 'cell';
    cell.disabled = !board;
    cell.removeAttribute('aria-disabled');
    cell.tabIndex = board && i === 0 ? 0 : -1;
  }
}

function updateTimer(now) {
  if (phase !== 'active') return;
  if (now - lastClockUpdate >= 40) {
    $('timer').textContent = seconds(Math.max(0, now - round.started));
    lastClockUpdate = now;
  }
  animation = requestAnimationFrame(updateTimer);
}

function start(board, id, keyboard) {
  requestAnimationFrame(() => {
    if (document.hidden && id) {
      startFailed('页面已切换，请回到本页重新开始。');
      return;
    }
    clearMiss();
    paintBoard(board);
    $('target').textContent = '1';
    $('progress').textContent = '0';
    $('timer').textContent = '0.000';
    $('mode').textContent = id ? '排名挑战' : (signedIn() ? '本机练习' : '游客练习');
    $('restart').hidden = false;
    $('cover').hidden = true;
    const challenge = $('board').closest('.challenge');
    const bounds = challenge.getBoundingClientRect();
    if (bounds.top < 0 || bounds.bottom > innerHeight) challenge.scrollIntoView({block: 'start'});
    round = {id, board, positions: [], started: performance.now(), elapsedMs: 0};
    phase = 'active';
    lastClockUpdate = round.started;
    animation = requestAnimationFrame(updateTimer);
    if (keyboard) cells[0].focus({preventScroll: true});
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

async function begin(keyboard, practice = false) {
  if (phase === 'starting' || phase === 'posting') return;
  phase = 'starting';
  round = null;
  cancelAnimationFrame(animation);
  clearMiss();
  paintBoard(null);
  $('target').textContent = '1';
  $('progress').textContent = '0';
  $('timer').textContent = '0.000';
  $('restart').hidden = true;
  $('cover').hidden = false;
  $('practice').hidden = true;
  $('retry-score').hidden = true;
  $('round-detail').hidden = true;
  $('start').disabled = true;
  $('prompt-title').textContent = '准备方格';
  $('prompt-note').textContent = '数字出现后开始计时。';
  if (!signedIn() || practice) {
    start(shuffle(), null, keyboard);
    return;
  }
  try {
    const result = await account.request(api + 'start', {method: 'POST', body: '{}', timeoutMs: 10000});
    if (!result?.runId || !validBoard(result.board)) throw new Error('无效方格');
    start(result.board, result.runId, keyboard);
  } catch (error) {
    startFailed(error.status ? error.message : '未能取得排名挑战方格。可以重试，或先在本机练习。');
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
      body: JSON.stringify({runId: round.id, positions: round.positions, elapsedMs: round.elapsedMs})
    });
    $('prompt-note').textContent = '成绩已提交';
    $('round-detail').textContent = '个人最快 ' + seconds(result.bestMs) + ' 秒 · 全站第 ' + result.rank + ' 名';
    $('round-detail').hidden = false;
    loadRanks();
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

function finish(endedAt, keyboard) {
  round.elapsedMs = Math.max(1, Math.round(endedAt - round.started));
  phase = 'finished';
  cancelAnimationFrame(animation);
  $('timer').textContent = seconds(round.elapsedMs);
  $('target').textContent = '完成';
  $('restart').hidden = true;
  $('prompt-title').textContent = seconds(round.elapsedMs) + ' 秒';
  $('prompt-note').textContent = signedIn() ? '本机练习已完成。' : '游客练习已完成。登录后再挑战即可上榜。';
  $('start').textContent = '再来一局';
  $('start').disabled = false;
  $('cover').hidden = false;
  for (const cell of cells) cell.disabled = true;
  if (keyboard) $('prompt-title').focus({preventScroll: true});
  if (round.id) submitScore();
}

function selectCell(event) {
  const cell = event.target.closest('.cell');
  if (phase !== 'active' || !cell) return;
  const endedAt = performance.now();
  const position = Number(cell.dataset.position);
  const expected = round.positions.length + 1;
  clearMiss();
  if (round.board[position] !== expected) {
    if (!cell.classList.contains('picked')) {
      missedCell = cell;
      cell.classList.add('missed');
      $('hint').textContent = '请先找 ' + expected;
      missTimer = setTimeout(clearMiss, 700);
    }
    return;
  }
  round.positions.push(position);
  cell.classList.add('picked');
  cell.setAttribute('aria-disabled', 'true');
  $('progress').textContent = expected;
  if (expected === size) finish(endedAt, event.detail === 0);
  else $('target').textContent = expected + 1;
}

function moveFocus(event) {
  if (phase !== 'active' || !event.target.matches('.cell')) return;
  const index = Number(event.target.dataset.position);
  const column = index % 6;
  const moves = {
    ArrowUp: Math.max(index - 6, column), ArrowDown: Math.min(index + 6, 30 + column),
    ArrowLeft: column ? index - 1 : index, ArrowRight: column < 5 ? index + 1 : index,
    Home: 0, End: size - 1
  };
  if (!Object.hasOwn(moves, event.key)) return;
  event.preventDefault();
  cells[moves[event.key]].focus();
}

async function loadRanks() {
  if (loadingRanks) {
    refreshAgain = true;
    return;
  }
  loadingRanks = true;
  $('refresh').disabled = true;
  $('ranking-status').textContent = '正在读取排行榜…';
  try {
    const result = await account.request(api + 'leaderboard', {anonymous: true, timeoutMs: 10000});
    if (!Array.isArray(result.entries)) throw new Error('无效排行榜');
    const fragment = document.createDocumentFragment();
    for (const entry of result.entries) {
      const row = document.createElement('tr');
      for (const value of [entry.rank, entry.nickname, seconds(entry.elapsedMs) + ' 秒']) {
        const cell = document.createElement('td');
        cell.textContent = value;
        row.append(cell);
      }
      fragment.append(row);
    }
    $('ranking-rows').replaceChildren(fragment);
    $('table-wrap').hidden = !result.entries.length;
    $('ranking-status').textContent = result.entries.length ? '' : '目前还没有成绩，登录并完成一局即可上榜。';
  } catch {
    $('ranking-status').textContent = $('table-wrap').hidden ? '暂时无法读取排行榜，请点击刷新重试。' : '暂时未能更新，以下为上次读取的成绩。';
  } finally {
    loadingRanks = false;
    $('refresh').disabled = false;
    if (refreshAgain) {
      refreshAgain = false;
      loadRanks();
    }
  }
}

makeCells();
updateAccount();
loadRanks();
$('board').addEventListener('click', selectCell);
$('board').addEventListener('keydown', moveFocus);
$('board').addEventListener('focusin', event => {
  if (!event.target.matches('.cell')) return;
  for (const cell of cells) cell.tabIndex = cell === event.target ? 0 : -1;
});
$('start').addEventListener('click', event => begin(event.detail === 0));
$('restart').addEventListener('click', event => begin(event.detail === 0));
$('practice').addEventListener('click', event => begin(event.detail === 0, true));
$('refresh').addEventListener('click', loadRanks);
$('retry-score').addEventListener('click', submitScore);
window.addEventListener('pet-account-session', updateAccount);
window.addEventListener('pageshow', event => { if (event.persisted) loadRanks(); });
