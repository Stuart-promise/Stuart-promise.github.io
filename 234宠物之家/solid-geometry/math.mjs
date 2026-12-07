// Distances, areas and volumes use the same Cartesian coordinate units.
import {makeRoundSolid, roundSupport, cutRound} from './round-sections.mjs?v=1';
const EPS = 1e-9;
const add = (a,b) => a.map((x,i) => x + b[i]);
const sub = (a,b) => a.map((x,i) => x - b[i]);
const scale = (a,k) => a.map(x => x*k);
const dot = (a,b) => a.reduce((sum,x,i) => sum + x*b[i], 0);
const cross = ([a,b,c],[d,e,f]) => [b*f-c*e,c*d-a*f,a*e-b*d];
const cross2 = ([a,b],[c,d]) => a*d-b*c;
const length = a => Math.hypot(...a);
const distance = (a,b) => length(sub(a,b));
const mean = pts => scale(pts.reduce(add), 1/pts.length);
const unit = p => scale(p,1/length(p));
const close = (a,b) => Math.abs(a-b) <= EPS*8*Math.max(1,Math.abs(a),Math.abs(b));

function meshVolume(faces) {
  if (!faces.length) return 0;
  const inside = mean(faces.flat());
  let volume = 0;
  for (const face of faces) {
    const base = sub(face[0],inside);
    for (let i=1; i+1<face.length; i++) {
      volume += Math.abs(dot(base,cross(sub(face[i],inside),sub(face[i+1],inside))))/6;
    }
  }
  return volume;
}

const square = (x,y,z) => [[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]];
function tri(edge,z) {
  const half=edge/2, r=half/Math.sqrt(3);
  return [[-half,-r,z],[half,-r,z],[0,2*r,z]];
}
function prismFaces(count) {
  const lower = Array.from({length:count},(_,i)=>i);
  return [lower, lower.map(i=>i+count), ...lower.map((i)=>{
    const j=(i+1)%count;
    return [i,j,j+count,i+count];
  })];
}

export function makeSolid(kind,dimensions={}) {
  let name, vertices, faces, insphere=null;
  function dimension(key,fallback) {
    const value=dimensions[key]===undefined ? fallback : dimensions[key];
    if (!Number.isFinite(value) || value<=0) throw new RangeError('尺寸必须为正的有限数值');
    return value;
  }
  // Only round-off in the dimensions counts as equality for simultaneous tangency.
  const equalSize=(a,b)=>Math.abs(a-b)<=32*Number.EPSILON*Math.max(a,b);
  const centeredBall = radius => ({center:[0,0,0],radius});
  if (kind === 'cone' || kind === 'cylinder') {
    return makeRoundSolid(kind,dimension('radius',1),dimension('height',2));
  }
  if (kind === 'sphere') {
    const radius=dimension('radius',1);
    return {kind,name:'球',vertices:[],labels:[],faces:[],edges:[],size:radius,volume:4*Math.PI*radius**3/3,
      sphere:centeredBall(radius),insphere:null};
  }
  if (kind === 'cube' || kind === 'box') {
    const [x,y,z] = kind === 'cube' ? Array(3).fill(dimension('edge',2)/2) :
      [dimension('width',3)/2,dimension('depth',2)/2,dimension('height',1.5)/2];
    name = kind === 'cube' ? '正方体' : '长方体';
    vertices = [...square(x,y,-z),...square(x,y,z)];
    faces = prismFaces(4);
    if (equalSize(x,y) && equalSize(x,z)) insphere=centeredBall(x);
  } else if (kind === 'tetra') {
    name='正四面体';
    const edge=dimension('edge',2), h=edge*Math.sqrt(2/3);
    vertices=[...tri(edge,-h/4),[0,0,3*h/4]];
    faces=[[0,1,2],[0,1,3],[1,2,3],[2,0,3]];
    insphere=centeredBall(h/4);
  } else if (kind === 'pyramid') {
    name='正四棱锥';
    const half=dimension('edge',2)/2, h=dimension('height',2);
    vertices=[...square(half,half,-h/2),[0,0,h/2]];
    faces=[[0,1,2,3],[0,1,4],[1,2,4],[2,3,4],[3,0,4]];
    const radius=h*half/(half+Math.hypot(h,half));
    insphere={center:[0,0,-h/2+radius],radius};
  } else if (kind === 'prism') {
    name='正三棱柱';
    const edge=dimension('edge',2), h=dimension('height',2/Math.sqrt(3)), r=edge/(2*Math.sqrt(3));
    vertices=[...tri(edge,-h/2),...tri(edge,h/2)];
    faces=prismFaces(3);
    if (equalSize(h/2,r)) insphere=centeredBall(r);
  } else {
    throw new RangeError('未知几何体');
  }
  const inside=mean(vertices);
  // Faces are counterclockwise as seen from outside, including bottom faces.
  faces=faces.map(face=>{
    const [a,b,c]=face.map(i=>vertices[i]);
    return dot(cross(sub(b,a),sub(c,a)),sub(a,inside))<0 ? face.slice().reverse() : face;
  });
  const found=new Map();
  for (const face of faces) {
    face.forEach((i,k)=>{
      const j=face[(k+1)%face.length], edge=[Math.min(i,j),Math.max(i,j)];
      found.set(edge.join(':'),edge);
    });
  }
  return {kind,name,vertices,labels:vertices.map((_,i)=>String.fromCharCode(65+i)),faces,
    edges:[...found.values()].sort((a,b)=>a[0]-b[0]||a[1]-b[1]),
    size:Math.max(...vertices.map(length)),volume:meshVolume(faces.map(f=>f.map(i=>vertices[i]))),insphere};
}

export function supportRange(solid,n) {
  if (solid.round) return roundSupport(solid,n);
  if (solid.sphere) {
    const c=dot(solid.sphere.center,n), r=length(n)*solid.sphere.radius;
    return [c-r,c+r];
  }
  const values=solid.vertices.map(p=>dot(p,n));
  return [Math.min(...values),Math.max(...values)];
}

export function planeThrough(a,b,c) {
  const ab=sub(b,a), ac=sub(c,a), normal=cross(ab,ac);
  if (length(ab)<EPS || length(ac)<EPS || length(normal)<=EPS*length(ab)*length(ac)) return null;
  const n=unit(normal);
  return {normal:n,offset:dot(n,a)};
}

function inPlane(frame,flat) {
  return add(frame.origin,add(scale(frame.u,flat[0]),scale(frame.v,flat[1])));
}
function flatten(frame,point) {
  const delta=sub(point,frame.origin);
  return [dot(delta,frame.u),dot(delta,frame.v)];
}

function polygonName(p) {
  const n=p.length, vectors=p.map((a,i)=>sub(p[(i+1)%n],a)), sides=vectors.map(length);
  const dir=vectors.map(unit);
  const cos=dir.map((e,i)=>dot(e,dir[(i+1)%n]));
  const equal=sides.every(d=>close(d,sides[0]));
  if (n===3) {
    const iso=sides.some((d,i)=>close(d,sides[(i+1)%3]));
    const right=cos.some(c=>close(c,0));
    if (equal) return '等边三角形';
    if (right) return iso ? '等腰直角三角形' : '直角三角形';
    return iso ? '等腰三角形' : '三角形';
  }
  if (n===4) {
    const right=cos.every(c=>close(c,0));
    if (right) return equal ? '正方形' : '矩形';
    if (equal) return '菱形';
    const parallel=i=>close(cross2(dir[i],dir[i+2]),0);
    if (parallel(0) && parallel(1)) return '平行四边形';
    if (parallel(0) || parallel(1)) return '梯形';
    return '四边形';
  }
  const names={5:'五边形',6:'六边形'};
  const name=names[n]||n+' 边形';
  return equal && cos.every(c=>close(c,cos[0])) ? '正'+name : name;
}

function findIncircle(p,frame) {
  // Every inward unit side normal must give the same signed distance to the center.
  const lines=p.map((a,i)=>{
    const [x,y]=unit(sub(p[(i+1)%p.length],a)), n=[-y,x];
    return {n,d:dot(n,a)};
  });
  const first=lines[0];
  const rows=lines.slice(1).map(l=>({v:sub(l.n,first.n),d:l.d-first.d}));
  let best=0, center;
  for (let i=0;i<rows.length;i++) {
    for (const b of rows.slice(i+1)) {
      const a=rows[i], det=cross2(a.v,b.v);
      if (Math.abs(det)<=best) continue;
      best=Math.abs(det);
      center=[(a.d*b.v[1]-b.d*a.v[1])/det,(a.v[0]*b.d-b.v[0]*a.d)/det];
    }
  }
  if (best<EPS) return null;
  const radius=dot(first.n,center)-first.d;
  if (radius<=EPS || !lines.every(l=>close(dot(l.n,center)-l.d,radius))) return null;
  return {center:inPlane(frame,center),flat:center,radius};
}

function addUnique(points,point) {
  if (!points.some(other=>distance(other,point)<=EPS)) points.push(point);
}
function crossing(a,b,da,db) {
  return add(a,scale(sub(b,a),da/(da-db)));
}
// Clip one face to one of the closed half-spaces, keeping its winding.
function clipFace(face,distances,sign) {
  const output=[];
  for (let i=0;i<face.length;i++) {
    const j=(i+1)%face.length, da=sign*distances[i], db=sign*distances[j];
    if (da>=-EPS) addUnique(output,face[i]);
    if ((da < -EPS && db > EPS) || (da > EPS && db < -EPS)) {
      addUnique(output,crossing(face[i],face[j],da,db));
    }
  }
  return output;
}

function cutPolyhedron(solid,cut) {
  const dists=solid.vertices.map(p=>dot(cut.normal,p)-cut.offset);
  const faces=solid.faces.map(f=>f.map(i=>solid.vertices[i]));
  const points=[];
  for (const [i,j] of solid.edges) {
    const di=dists[i], dj=dists[j];
    if (Math.abs(di)<=EPS) addUnique(points,solid.vertices[i]);
    if (Math.abs(dj)<=EPS) addUnique(points,solid.vertices[j]);
    if ((di < -EPS && dj > EPS) || (di > EPS && dj < -EPS)) {
      addUnique(points,crossing(solid.vertices[i],solid.vertices[j],di,dj));
    }
  }
  if (points.length>=3) {
    const center=mean(points);
    const angle=p=>Math.atan2(dot(sub(p,center),cut.v),dot(sub(p,center),cut.u));
    points.sort((a,b)=>angle(a)-angle(b));
  }
  cut.points=points;
  cut.flat=points.map(p=>flatten(cut,p));
  if (points.length===1) { cut.kind='point'; cut.name='点'; }
  if (points.length===2) { cut.kind='segment'; cut.name='线段'; }
  if (points.length>=3) {
    cut.kind='polygon';
    cut.name=polygonName(cut.flat);
    // Relative to a vertex to avoid cancellation for tiny sections near a corner.
    const first=cut.flat[0];
    for (let i=1;i+1<points.length;i++) cut.area+=cross2(sub(cut.flat[i],first),sub(cut.flat[i+1],first))/2;
    cut.area=Math.abs(cut.area);
    cut.perimeter=cut.flat.reduce((sum,p,i)=>sum+distance(p,cut.flat[(i+1)%points.length]),0);
    cut.incircle=findIncircle(cut.flat,cut);
  }
  if (Math.min(...dists)>=-EPS) { cut.positive=faces; cut.positiveVolume=solid.volume; }
  else if (Math.max(...dists)<=EPS) { cut.negative=faces; cut.negativeVolume=solid.volume; }
  else {
    for (const sign of [1,-1]) {
      const clipped=faces.map((f,i)=>clipFace(f,solid.faces[i].map(v=>dists[v]),sign)).filter(f=>f.length>=3);
      clipped.push(sign>0 ? points.slice().reverse() : points.slice());
      if (sign>0) { cut.positive=clipped; cut.positiveVolume=meshVolume(clipped); }
      else { cut.negative=clipped; cut.negativeVolume=meshVolume(clipped); }
    }
  }
}

const SEGMENTS=40;
function cutSphere(solid,cut) {
  const {center,radius:r}=solid.sphere, n=cut.normal;
  const d=cut.offset-dot(n,center);
  const around=Array.from({length:SEGMENTS},(_,i)=>{
    const t=2*Math.PI*i/SEGMENTS;
    return add(scale(cut.u,Math.cos(t)),scale(cut.v,Math.sin(t)));
  });
  const ring=(center,radius)=>around.map(dir=>add(center,scale(dir,radius)));
  const circleCenter=add(center,scale(n,d));
  if (Math.abs(Math.abs(d)-r)<=EPS) {
    cut.kind='point'; cut.name='点';
    cut.points=[add(center,scale(n,Math.sign(d)*r))];
    cut.flat=cut.points.map(p=>flatten(cut,p));
  } else if (Math.abs(d)<r) {
    const radius=Math.sqrt((r-d)*(r+d));
    cut.kind='circle'; cut.name='圆';
    cut.circle={center:circleCenter,flat:flatten(cut,circleCenter),radius};
    cut.area=Math.PI*radius**2;
    cut.perimeter=2*Math.PI*radius;
    cut.points=ring(circleCenter,radius);
    cut.flat=cut.points.map(p=>flatten(cut,p));
  }
  // Curved surfaces are sampled for display only. Caps share the section's exact ring.
  function skin(start,end,first,last) {
    const steps=Math.max(1,Math.ceil(14*(end-start)/Math.PI));
    const faces=[];
    let top=first;
    for (let i=1;i<=steps;i++) {
      const phi=start+(end-start)*i/steps;
      const next=i===steps ? last : ring(add(center,scale(n,r*Math.cos(phi))),r*Math.sin(phi));
      for (let j=0;j<SEGMENTS;j++) {
        const k=(j+1)%SEGMENTS;
        if (top.length===1) faces.push([top[0],next[j],next[k]]);
        else if (next.length===1) faces.push([top[j],next[0],top[k]]);
        else faces.push([top[j],next[j],next[k],top[k]]);
      }
      top=next;
    }
    return faces;
  }
  const north=[add(center,scale(n,r))], south=[sub(center,scale(n,r))];
  if (!cut.circle) {
    const full=skin(0,Math.PI,north,south);
    if (d<0) { cut.positive=full; cut.positiveVolume=solid.volume; }
    else { cut.negative=full; cut.negativeVolume=solid.volume; }
    return;
  }
  const phi=Math.acos(d/r);
  cut.positive=skin(0,phi,north,cut.points);
  cut.negative=skin(phi,Math.PI,cut.points,south);
  cut.positive.push(cut.points.slice().reverse());
  cut.negative.push(cut.points.slice());
  const volume=h=>Math.PI*h*h*(3*r-h)/3;
  cut.positiveVolume=volume(r-d);
  cut.negativeVolume=volume(r+d);
}

// Plane equation normal·p = offset; u×v = normal for the returned orthonormal frame.
export function cutSolid(solid,normal,offset) {
  const norm=length(normal);
  if (!Number.isFinite(norm) || norm<=EPS || !Number.isFinite(offset)) throw new RangeError('截平面未定义');
  const n=scale(normal,1/norm), d=offset/norm;
  const reference=Math.abs(n[2])<0.9 ? [0,0,1] : [0,1,0];
  const u=unit(cross(reference,n)),v=cross(n,u);
  const cut={kind:'empty',name:'无交集',normal:n,offset:d,origin:scale(n,d),u,v,points:[],flat:[],
    area:0,perimeter:0,incircle:null,circle:null,positive:[],negative:[],positiveVolume:0,negativeVolume:0};
  if (solid.sphere) cutSphere(solid,cut);
  else if (solid.round) cutRound(solid,cut);
  else cutPolyhedron(solid,cut);
  return cut;
}
