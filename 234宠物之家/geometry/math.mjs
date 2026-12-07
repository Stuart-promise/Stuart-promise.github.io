export const distance = (a, b) => Math.hypot(a.x-b.x, a.y-b.y);
export const degrees = radians => radians * 180 / Math.PI;
const cross = (a,b,c) => (b.x-a.x)*(c.y-a.y) - (b.y-a.y)*(c.x-a.x);

export function angle(a, vertex, b) {
  const dot = (a.x-vertex.x)*(b.x-vertex.x) + (a.y-vertex.y)*(b.y-vertex.y);
  return Math.atan2(Math.abs(cross(vertex,a,b)), dot);
}

export function triangle(a,b,c) {
  const twiceArea = cross(a,b,c), ab = distance(a,b), ac = distance(a,c), bc = distance(b,c);
  if (Math.min(ab,ac,bc) < 2 || Math.abs(twiceArea)/Math.max(ab,ac,bc) < 1) return null;
  const bx=b.x-a.x, by=b.y-a.y, cx=c.x-a.x, cy=c.y-a.y;
  const center = {
    x:a.x+(cy*ab**2-by*ac**2)/(2*twiceArea),
    y:a.y+(bx*ac**2-cx*ab**2)/(2*twiceArea)
  };
  // AD is the internal bisector: BD / DC = AB / AC.
  const t = ab/(ab+ac), foot = {x:b.x+t*(c.x-b.x),y:b.y+t*(c.y-b.y)};
  const maxAngle = Math.max(angle(a,b,c),angle(b,a,c),angle(a,c,b));
  const kind = Math.abs(maxAngle-Math.PI/2)<1e-8 ? '直角' : maxAngle < Math.PI/2 ? '锐角' : '钝角';
  return {center,foot,kind,maxAngle};
}

export const ring = {x:270,y:180,r:130};
export const onRing = t => ({x:ring.x+ring.r*Math.cos(t), y:ring.y+ring.r*Math.sin(t)});
export const direction = (a,b) => Math.atan2(b.y-a.y,b.x-a.x);
export const clockwise = (from,to) => ((to-from)%(2*Math.PI)+2*Math.PI)%(2*Math.PI);

export function interceptedArc(a,b,p) {
  if (Math.min(distance(a,b),distance(a,p),distance(b,p)) < 2) return null;
  const start = direction(ring,a), end = direction(ring,b);
  const forward = clockwise(start,end), throughP = clockwise(start,direction(ring,p)) < forward;
  return {sweep: throughP ? 0 : 1, size: throughP ? 2*Math.PI-forward : forward, inscribed:angle(a,p,b)};
}
