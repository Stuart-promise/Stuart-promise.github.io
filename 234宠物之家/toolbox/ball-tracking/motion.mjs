// Coordinates are independent of screen size so resizing keeps the same field and paths.
export const WIDTH = 1000;
export const HEIGHT = 800;
const RADIUS = 55;
const GAP = 12;
const SEPARATION = RADIUS * 2 + GAP;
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
      speed: (175 + Math.random() * 35) * speed / 100,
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

function separate(a, b) {
  const x = b.x - a.x, y = b.y - a.y;
  const distance = Math.hypot(x, y);
  if (distance >= SEPARATION) return;
  const nx = distance ? x / distance : 1, ny = distance ? y / distance : 0;
  const correction = (SEPARATION - distance) / 2;
  a.x -= nx * correction;
  a.y -= ny * correction;
  b.x += nx * correction;
  b.y += ny * correction;
  // Keep identities on their respective sides of a collision.
  const aNormal = a.dx * nx + a.dy * ny;
  const bNormal = b.dx * nx + b.dy * ny;
  if (aNormal > 0) {
    a.dx -= 2 * aNormal * nx;
    a.dy -= 2 * aNormal * ny;
  }
  if (bNormal < 0) {
    b.dx -= 2 * bNormal * nx;
    b.dy -= 2 * bNormal * ny;
  }
}

export function advance(balls, elapsed, delta) {
  // Small, fixed-size upper bound on substeps also keeps slow touch devices from tunneling through a ball.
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
    for (let i = 0; i < balls.length; i++) {
      for (let j = i + 1; j < balls.length; j++) separate(balls[i], balls[j]);
    }
    for (const b of balls) reflectAtEdges(b);
  }
}
