import {RING_RADIUS, createRound, positionsAt} from './motion.mjs?v=circle1';

const arena = document.getElementById('arena');
const field = document.getElementById('field');
const settings = document.querySelector('.settings');
const start = document.getElementById('start');
const stage = document.getElementById('stage');
const time = document.getElementById('time');
const progress = document.getElementById('progress');
const layer = document.getElementById('balls');
const response = document.getElementById('response');
const answers = document.getElementById('answers');
const question = document.getElementById('question');
const feedback = document.getElementById('feedback');
let round;
let balls = [];
let elapsed = 0;
let previous = null;
let frame = 0;
let secondsLeft = 0;

arena.style.setProperty('--ring-size', (RING_RADIUS * 200) + '%');

function stopClock() {
  cancelAnimationFrame(frame);
  frame = 0;
  previous = null;
}

function draw() {
  const diameter = round.ballRadius * 2;
  positionsAt(round, elapsed).forEach(({x, y}, index) => {
    // Translate relative to each ball's own diameter so resizing preserves its path.
    balls[index].style.transform = 'translate(' + (100 * x / diameter - 50) + '%, ' + (100 * y / diameter - 50) + '%)';
  });
}

function prepare() {
  stopClock();
  const count = Number(settings.querySelector('input:checked').value);
  round = createRound(count);
  elapsed = 0;
  secondsLeft = Math.ceil(round.duration);
  arena.dataset.phase = 'idle';
  arena.style.setProperty('--ball-size', (round.ballRadius * 200) + '%');
  arena.style.setProperty('--digit-size', (round.ballRadius * 100) + 'cqi');
  balls = Array.from({length: count}, (_, index) => {
    const ball = document.createElement('span');
    ball.className = 'ball';
    ball.dataset.number = index + 1;
    ball.textContent = index + 1;
    return ball;
  });
  layer.replaceChildren(...balls);
  draw();
  settings.append(start);
  response.hidden = true;
  answers.replaceChildren();
  feedback.textContent = '';
  stage.textContent = '准备观察';
  time.textContent = '';
  progress.value = 0;
  document.getElementById('summary').textContent = (count - 1) + ' 次进圈 · 约 ' + secondsLeft + ' 秒';
  start.textContent = '开始观察';
}

function showAnswers() {
  arena.dataset.phase = 'answer';
  stage.textContent = '观察结束';
  time.textContent = '';
  start.textContent = '换一局';
  answers.style.setProperty('--answer-columns', Math.sqrt(round.count));
  for (let number = 1; number <= round.count; number++) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.number = number;
    button.textContent = number;
    answers.append(button);
  }
  response.hidden = false;
  question.focus({preventScroll: true});
  response.scrollIntoView({block: 'nearest'});
}

function tick(now) {
  frame = 0;
  if (document.hidden || arena.dataset.phase !== 'watching') return;
  if (previous !== null) {
    // A suspended tab or a slow frame must never skip a ball's visit.
    elapsed = Math.min(round.duration, elapsed + Math.min(.1, Math.max(0, now - previous) / 1000));
  }
  previous = now;
  draw();
  const remaining = Math.ceil(round.duration - elapsed);
  if (remaining !== secondsLeft) {
    secondsLeft = remaining;
    time.textContent = '剩余 ' + remaining + ' 秒';
  }
  const percent = Math.floor(elapsed / round.duration * 100);
  if (progress.value !== percent) progress.value = percent;
  if (elapsed >= round.duration) {
    showAnswers();
    return;
  }
  frame = requestAnimationFrame(tick);
}

function syncClock() {
  stopClock();
  if (!document.hidden && arena.dataset.phase === 'watching') frame = requestAnimationFrame(tick);
}

function begin() {
  if (arena.dataset.phase !== 'idle') prepare();
  arena.dataset.phase = 'watching';
  stage.textContent = '观察进圈的号码';
  time.textContent = '剩余 ' + secondsLeft + ' 秒';
  start.textContent = '重新开始';
  field.scrollIntoView({block: 'nearest'});
  syncClock();
}

function answer(event) {
  const button = event.target.closest('button[data-number]');
  if (!button || arena.dataset.phase !== 'answer') return;
  const selected = Number(button.dataset.number);
  arena.dataset.phase = 'result';
  for (const option of answers.children) {
    option.disabled = true;
    if (Number(option.dataset.number) === round.missing) option.classList.add('correct');
  }
  if (selected === round.missing) {
    feedback.textContent = '答对了！' + round.missing + ' 号球一直留在圈外。';
  } else {
    button.classList.add('incorrect');
    feedback.textContent = '你选了 ' + selected + ' 号。一直留在圈外的是 ' + round.missing + ' 号球。';
  }
  stage.textContent = '本轮结束';
  start.textContent = '再来一局';
  response.append(start);
  feedback.focus({preventScroll: true});
  start.scrollIntoView({block: 'nearest'});
}

settings.addEventListener('change', prepare);
start.addEventListener('click', begin);
answers.addEventListener('click', answer);
document.addEventListener('visibilitychange', syncClock);
window.addEventListener('pagehide', stopClock);
window.addEventListener('pageshow', syncClock);
prepare();
start.disabled = false;
