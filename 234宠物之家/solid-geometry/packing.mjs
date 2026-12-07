import {axisRange, largestBall, maxRadiusAt} from './ball.mjs?v=round2';

const distance = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const interpolate = (a,b,f) => a.map((v,k)=>v+(b[k]-v)*f);

// Free radius at a specified center, constrained by both the container and the other balls.
export function availableRadius(solid,center,others) {
  let radius=maxRadiusAt(solid,center);
  for (const other of others) radius=Math.min(radius,distance(center,other.center)-other.radius);
  return radius;
}

export function travelRange(solid,ball,axis,others) {
  const range=axisRange(solid,ball,axis);
  const x=ball.center[axis];
  if (!range) return [x,x];
  let [low,high]=range;
  const tolerance=64*Number.EPSILON*solid.size;
  for (const other of others) {
    const sum=ball.radius+other.radius;
    const j=(axis+1)%3, k=(axis+2)%3;
    const across=Math.hypot(ball.center[j]-other.center[j],ball.center[k]-other.center[k]);
    if (sum-across<=tolerance) continue;
    const half=Math.sqrt((sum-across)*(sum+across));
    // Only the interval containing the current center is reachable along this axis.
    if (x<other.center[axis]) high=Math.min(high,other.center[axis]-half);
    else low=Math.max(low,other.center[axis]+half);
  }
  return [Math.min(low,x),Math.max(high,x)];
}

function boundarySamples(solid) {
  if (solid.sphere) {
    const {radius,center}=solid.sphere, points=[];
    for (let x=-1;x<=1;x++) for (let y=-1;y<=1;y++) for (let z=-1;z<=1;z++) {
      const norm=Math.hypot(x,y,z);
      if (norm) points.push([x,y,z].map((v,k)=>center[k]+radius*v/norm));
    }
    return points;
  }
  if (solid.round) {
    const {radius,lower,upper}=solid.round, points=[[0,0,upper],[0,0,lower]];
    for (let i=0;i<16;i++) {
      const phi=i*Math.PI/8, x=radius*Math.cos(phi), y=radius*Math.sin(phi);
      points.push([x,y,lower]);
      if (solid.kind==='cylinder') points.push([x,y,upper]);
    }
    return points;
  }
  return solid.vertices;
}

export function placeBall(solid,others) {
  const optimum=largestBall(solid);
  if (!others.length) return {center:optimum.center,radius:optimum.radius/2};
  const boundary=boundarySamples(solid);
  let best=null;
  function consider(center) {
    const room=availableRadius(solid,center,others);
    if (room>128*Number.EPSILON*solid.size && (!best || room>best.room)) best={center,room};
  }
  consider(optimum.center);
  // The lattice covers interior gaps; near-boundary rays also find thin pockets.
  const bounds=[0,1,2].map(k=>[Math.min(...boundary.map(p=>p[k])),Math.max(...boundary.map(p=>p[k]))]);
  const fractions=[.12,.3,.5,.7,.88];
  for (const x of fractions) for (const y of fractions) for (const z of fractions) {
    consider([x,y,z].map((f,k)=>bounds[k][0]+f*(bounds[k][1]-bounds[k][0])));
  }
  for (const tip of boundary) {
    for (let t=.5;t>Number.EPSILON;t/=2) {
      const center=interpolate(tip,optimum.center,t);
      consider(center);
      // All remaining points on this ray have at most this wall clearance.
      if (best && maxRadiusAt(solid,center)<=best.room) break;
    }
  }
  // Leave room to move the newly placed ball and keep it comparable to the first.
  return best ? {center:best.center,radius:Math.min(optimum.radius/2,best.room*.8)} : null;
}

export function refitBalls(previous,next,balls) {
  if (!balls.length) return balls;
  const anchor=largestBall(next);
  if (balls.length===1) {
    const ball=balls[0];
    const keep=previous?.kind===next.kind && maxRadiusAt(next,ball.center)>=Math.min(anchor.radius,ball.radius);
    const center=keep?ball.center:anchor.center;
    const radius=Math.min(ball.radius,maxRadiusAt(next,center));
    return keep && radius===ball.radius ? balls : [{...ball,center,radius}];
  }
  const fits=layout=>layout.every(ball=>maxRadiusAt(next,ball.center)>=ball.radius);
  if (fits(balls)) return balls;
  // A common translation and scaling preserves pairwise separations and identities.
  const origin=[0,1,2].map(k=>{
    let low=Infinity,high=-Infinity;
    for (const ball of balls) {
      low=Math.min(low,ball.center[k]-ball.radius);
      high=Math.max(high,ball.center[k]+ball.radius);
    }
    return (low+high)/2;
  });
  const layout=scale=>balls.map(ball=>({...ball,radius:scale*ball.radius,
    center:anchor.center.map((x,k)=>x+scale*(ball.center[k]-origin[k]))}));
  const translated=layout(1);
  if (fits(translated)) return translated;
  let low=0,high=1;
  for (let i=0;i<60;i++) {
    const middle=(low+high)/2;
    if (fits(layout(middle))) low=middle; else high=middle;
  }
  return layout(low);
}
