// Radius and coordinates are fractions of the side of the square playfield.
export const RING_RADIUS = 0.16;

const LEVELS = {
  9:  {innerCount: 4,  ballRadius: 0.059, secondsPerVisit: 2.4},
  16: {innerCount: 6,  ballRadius: 0.051, secondsPerVisit: 2.25},
  25: {innerCount: 10, ballRadius: 0.045, secondsPerVisit: 2.05}
};
const TAU = Math.PI * 2;
const LEAD_IN = 1.2;
const TAIL = 0.5;

function shuffle(values, random) {
  const result = values.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function createRound(count, random = Math.random) {
  const level = LEVELS[count];
  if (!level) throw new RangeError('数字球数量应为 9、16 或 25');

  const numbers = Array.from({length: count}, (_, i) => i + 1);
  const visits = shuffle(numbers, random);
  const missing = visits.pop();
  const lanes = [level.innerCount, count - level.innerCount];
  const order = shuffle(numbers, random);
  const balls = [];
  const direction = random() < 0.5 ? -1 : 1;

  // Two loose orbits keep all numbers readable. The number, position and
  // visit order are randomized independently, including the omitted number.
  for (const [lane, size] of lanes.entries()) {
    const offset = random() * TAU;
    const drift = (0.13 + 0.13 * random()) * (lane === 0 ? direction : -direction);
    const spacing = TAU / size;
    for (let i = 0; i < size; i++) {
      const number = order.pop();
      balls[number - 1] = {
        number, drift, spacing, angle: offset + spacing * i,
        radius: lane === 0 ? 0.275 : 0.42,
        phase: random() * TAU, wobble: 0.42 + random() * 0.4
      };
    }
  }
  return {
    count, missing, visits, balls, ballRadius: level.ballRadius,
    secondsPerVisit: level.secondsPerVisit,
    duration: LEAD_IN + visits.length * level.secondsPerVisit + TAIL
  };
}

function smoothStep(t) {
  return t * t * (3 - 2 * t);
}

function excursion(progress) {
  if (progress < 0.32) return smoothStep(progress / 0.32);
  if (progress < 0.62) return 1;
  if (progress < 0.94) return smoothStep((0.94 - progress) / 0.32);
  return 0;
}

export function positionsAt(round, seconds) {
  const t = Math.max(0, Math.min(seconds, round.duration));
  const slot = (t - LEAD_IN) / round.secondsPerVisit;
  const index = Math.floor(slot);
  const visitor = round.visits[index];
  const inward = visitor === undefined ? 0 : excursion(slot - index);

  return round.balls.map(ball => {
    const wave = t * ball.wobble + ball.phase;
    const angle = ball.angle + ball.drift * t +
      ball.spacing * (0.1 * Math.sin(wave) + 0.05 * Math.sin(0.41 * t - ball.phase));
    const orbitRadius = ball.radius + 0.011 * Math.sin(wave * 0.83 + ball.phase);
    // The visitor holds near the center; all other balls stay completely clear of the ring.
    const radius = ball.number === visitor ? orbitRadius + (0.028 - orbitRadius) * inward : orbitRadius;
    return {number: ball.number, x: 0.5 + radius * Math.cos(angle), y: 0.5 + radius * Math.sin(angle)};
  });
}
