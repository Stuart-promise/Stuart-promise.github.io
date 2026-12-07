const difference = (a,b) => a.map((value,i)=>value-b[i]);
const dot = (a,b) => a.reduce((sum,value,i)=>sum+value*b[i],0);
const cross = ([ax,ay,az],[bx,by,bz]) => [ay*bz-az*by, az*bx-ax*bz, ax*by-ay*bx];
const numericalTolerance = scale => 64*Number.EPSILON*scale;
const faceCache = new WeakMap();

function facePlanes(solid) {
  if (faceCache.has(solid)) return faceCache.get(solid);
  // makeSolid winds every face counterclockwise when seen from outside.
  const planes=solid.faces.map(face=>{
    const [a,b,c]=face.slice(0,3).map(i=>solid.vertices[i]);
    const normal=cross(difference(b,a),difference(c,a));
    const length=Math.hypot(...normal);
    return {point:a,normal:normal.map(value=>value/length)};
  });
  faceCache.set(solid,planes);
  return planes;
}

function clearance(plane,center) {
  return dot(plane.normal,difference(plane.point,center));
}

// Signed inward clearance: negative if the center itself is outside.
export function maxRadiusAt(solid,center) {
  if (solid.sphere) return solid.sphere.radius-Math.hypot(...difference(center,solid.sphere.center));
  if (solid.round) {
    const {lower,upper,height,radius}=solid.round;
    const [x,y,z]=center, radial=Math.hypot(x,y);
    if (solid.kind==='cylinder') return Math.min(z-lower,upper-z,radius-radial);
    const side=(radius*(upper-z)-height*radial)/Math.hypot(radius,height);
    return Math.min(z-lower,side);
  }
  return Math.min(...facePlanes(solid).map(plane=>clearance(plane,center)));
}

export function largestBall(solid) {
  const ball=solid.sphere || solid.insphere;
  if (ball) return {center:[...ball.center],radius:ball.radius};
  // For the centered box and right equilateral prism, the origin attains
  // the smaller of half the height and the base's inradius.
  const center=[0,0,0];
  return {center,radius:maxRadiusAt(solid,center)};
}

// Hold the other two coordinates fixed. An infeasible line of centers has no range.
export function axisRange(solid,ball,axisIndex) {
  if (!Number.isInteger(axisIndex) || axisIndex<0 || axisIndex>2) throw new RangeError('坐标轴无效');
  const {center,radius}=ball;
  if (!Number.isFinite(radius) || radius<0 || !center.every(Number.isFinite)) return null;
  const tol=numericalTolerance(Math.max(solid.size,Math.hypot(...center),radius));
  if (solid.round) {
    const {radius:R,height:H,lower,upper}=solid.round;
    const [x,y,z]=center, slopeLength=Math.hypot(R,H);
    if (axisIndex===2) {
      const radial=Math.hypot(x,y);
      if (solid.kind==='cylinder' && radial>R-radius+tol) return null;
      const low=lower+radius, high=solid.kind==='cylinder' ? upper-radius :
        upper-(H*radial+radius*slopeLength)/R;
      return high<low-tol ? null : [low,Math.max(low,high)];
    }
    if (z<lower+radius-tol || (solid.kind==='cylinder' && z>upper-radius+tol)) return null;
    let available=solid.kind==='cylinder' ? R-radius : (R*(upper-z)-radius*slopeLength)/H;
    const across=Math.abs(center[1-axisIndex]);
    if (available<across-tol) return null;
    available=Math.max(across,available);
    const reach=Math.sqrt((available-across)*(available+across));
    return [-reach,reach];
  }
  if (solid.sphere) {
    const {center:origin,radius:outer}=solid.sphere;
    const available=outer-radius;
    const delta=difference(center,origin);
    delta[axisIndex]=0;
    const across=Math.hypot(...delta);
    if (available< -tol || across>available+tol) return null;
    const reach=Math.abs(available-across)<=tol ? 0 : Math.sqrt((available-across)*(available+across));
    return [origin[axisIndex]-reach,origin[axisIndex]+reach];
  }
  let low=-Infinity, high=Infinity;
  for (const plane of facePlanes(solid)) {
    const coefficient=plane.normal[axisIndex];
    let slack=clearance(plane,center)-radius;
    if (Math.abs(slack)<=tol) slack=0;
    if (coefficient===0) {
      if (slack<0) return null;
    } else {
      const boundary=center[axisIndex]+slack/coefficient;
      if (coefficient>0) high=Math.min(high,boundary);
      else low=Math.max(low,boundary);
    }
  }
  if (low>high+tol) return null;
  if (low>high) return [(low+high)/2,(low+high)/2];
  return [low,high];
}

export function ballSection(ball,normal,offset) {
  if (!ball || !normal || !Number.isFinite(offset)) return null;
  const norm=Math.hypot(...normal);
  if (!Number.isFinite(norm) || norm===0) return null;
  const unit=normal.map(value=>value/norm), d=offset/norm;
  const signed=d-dot(unit,ball.center);
  const center=ball.center.map((value,i)=>value+signed*unit[i]);
  const distance=Math.abs(signed), r=ball.radius;
  const tol=numericalTolerance(Math.max(r,Math.hypot(...ball.center),Math.abs(d)));
  if (distance>r+tol) return {kind:'empty',center,radius:0};
  if (Math.abs(distance-r)<=tol) return {kind:'point',center,radius:0};
  return {kind:'circle',center,radius:Math.sqrt((r-distance)*(r+distance))};
}
