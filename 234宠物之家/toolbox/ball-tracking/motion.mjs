// Coordinates are independent of screen size so resizing keeps the same field and paths.
export const WIDTH = 1000;
export const HEIGHT = 800;
const RADIUS = 55;
const EDGE = RADIUS + 5;
const TAU = 2 * Math.PI;
const clamp = (n, low, high) => Math.max(low, Math.min(n, high));

export function createField(count, speed) {
  const slots = Array.from({length: 16}, (_, i) => i);
  for (let i = slots.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [slots[i], slots[j]] = [slots[j], slots[i]];
  }
  return slots.slice(0, count).map(slot => {
    const angle = Math.random() * TAU;
    return {
      x: (slot % 4 + .5) * 250 + (Math.random() - .5) * 100,
      y: (Math.floor(slot / 4) + .5) * 200 + (Math.random() - .5) * 70,
      dx: Math.cos(angle), dy: Math.sin(angle),
      speed: (262.5 + Math.random() * 52.5) * speed / 100,
      turn: .8 + Math.random() * 1.5,
      phase: Math.random() * TAU
    };
  });
}

function reflectAtEdges(ball) {
  if (ball.x <= EDGE) ball.dx = Math.abs(ball.dx);
  if (ball.x >= WIDTH - EDGE) ball.dx = -Math.abs(ball.dx);
  if (ball.y <= EDGE) ball.dy = Math.abs(ball.dy);
  if (ball.y >= HEIGHT - EDGE) ball.dy = -Math.abs(ball.dy);
  ball.x = clamp(ball.x, EDGE, WIDTH - EDGE);
  ball.y = clamp(ball.y, EDGE, HEIGHT - EDGE);
}

export function advance(balls, elapsed, delta) {
  // Short substeps keep turns and wall reflections smooth across frame rates.
  const steps = Math.max(1, Math.ceil(delta * 90));
  const dt = delta / steps;
  for (let step = 0; step < steps; step++) {
    const t = elapsed + step * dt;
    for (const b of balls) {
      const turn = (Math.sin(t * b.turn + b.phase) + .55 * Math.sin(t * .72 - b.phase)) * dt;
      const c = Math.cos(turn), s = Math.sin(turn);
      const dx = b.dx * c - b.dy * s;
      b.dy = b.dx * s + b.dy * c;
      b.dx = dx;
      b.x += b.dx * b.speed * dt;
      b.y += b.dy * b.speed * dt;
      reflectAtEdges(b);
    }
  }
}
