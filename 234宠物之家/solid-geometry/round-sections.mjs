// A round surface is sampled for drawing. All plane and containment bounds use the circular rims.
const N=96, TAU=2*Math.PI;
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const near=(a,b,scale)=>Math.abs(a-b)<=128*Number.EPSILON*scale;
const flat=(p,cut)=>[dot(p,cut.u),dot(p,cut.v)];
const uniform=Array.from({length:N},(_,i)=>i*TAU/N);

function mesh(kind,r,z0,z1,angles) {
  const bottom=angles.map(t=>[r*Math.cos(t),r*Math.sin(t),z0]), n=bottom.length;
  const cone=kind==='cone', vertices=bottom.concat(cone?[[0,0,z1]]:bottom.map(([x,y])=>[x,y,z1]));
  const ids=bottom.map((_,i)=>i), faces=[ids.slice().reverse()];
  if (!cone) faces.push(ids.map(i=>i+n));
  for (let i=0;i<n;i++) {
    const j=(i+1)%n;
    faces.push(cone?[i,j,n]:[i,j,j+n,i+n]);
  }
  return {vertices,faces};
}
export function makeRoundSolid(kind,radius,height) {
  const lower=-height/2, upper=height/2, cone=kind==='cone';
  const {vertices,faces}=mesh(kind,radius,lower,upper,uniform);
  const r=cone?radius*height/(radius+Math.hypot(radius,height)):radius;
  const hasInsphere=cone || near(height,2*radius,Math.max(height,2*radius));
  const labels=vertices.map((_,i)=>cone && i===N?'S':'');
  return {kind,name:cone?'圆锥':'圆柱',round:{radius,height,lower,upper},vertices,faces,labels,edges:[],
    featureIndices:cone?[N]:[],size:Math.hypot(radius,upper),volume:Math.PI*radius**2*height/(cone?3:1),
    insphere:hasInsphere?{center:[0,0,cone?lower+r:0],radius:r}:null};
}
export function roundSupport(solid,n) {
  const {radius,lower,upper}=solid.round, radial=radius*Math.hypot(n[0],n[1]);
  const bottom=n[2]*lower, top=n[2]*upper, topRadial=solid.kind==='cone'?0:radial;
  return [Math.min(bottom-radial,top-topRadial),Math.max(bottom+radial,top+topRadial)];
}

function outline(cut,pts) {
  cut.points=pts;
  cut.flat=pts.map(p=>flat(p,cut));
  if (pts.length<3) return;
  const [u,v]=cut.flat[0];
  let twice=0;
  for (let i=1;i+1<pts.length;i++) {
    const [x,y]=cut.flat[i], [a,b]=cut.flat[i+1];
    twice+=(x-u)*(b-v)-(y-v)*(a-u);
  }
  if (twice<0) {cut.points.reverse();cut.flat.reverse();}
}
function point(cut,p) {cut.kind='point';cut.name='点';outline(cut,[p]);}
function segment(cut,a,b) {cut.kind='segment';cut.name='线段';outline(cut,[a,b]);}
function polygon(cut,points) {
  outline(cut,points);cut.kind='polygon';
  const p=cut.points, lengths=p.map((a,i)=>dist(a,p[(i+1)%p.length]));
  cut.perimeter=lengths.reduce((s,v)=>s+v,0);
  if (p.length===3) {
    const [[x,y],[a,b],[c,d]]=cut.flat;
    cut.area=Math.abs((a-x)*(d-y)-(b-y)*(c-x))/2;
    const sorted=[...lengths].sort((m,n)=>m-n);
    const equal=near(sorted[0],sorted[2],cut.perimeter);
    const right=near(sorted[0]**2+sorted[1]**2,sorted[2]**2,cut.perimeter**2);
    cut.name=equal?'等边三角形':right?'等腰直角三角形':'等腰三角形';
    const center=p[0].map((_,k)=>(p[0][k]*lengths[1]+p[1][k]*lengths[2]+p[2][k]*lengths[0])/cut.perimeter);
    cut.incircle={center,flat:flat(center,cut),radius:2*cut.area/cut.perimeter};
  } else {
    cut.area=lengths[0]*lengths[1];
    const square=near(lengths[0],lengths[1],cut.perimeter);
    cut.name=square?'正方形':'矩形';
    if (square) {
      const center=p[0].map((x,k)=>(x+p[2][k])/2);
      cut.incircle={center,flat:flat(center,cut),radius:lengths[0]/2};
    }
  }
}

// Fraction of a disk on the positive side of the line x=q, in radius units.
function diskFraction(q) {
  if (q>=1) return 0;
  if (q<=-1) return 1;
  if (q<0) return 1-diskFraction(-q);
  const angle=Math.acos(q);
  if (angle<.02) return (2/3)*angle**3*(1-angle**2/5+2*angle**4/105)/Math.PI;
  return (angle-q*Math.sqrt((1-q)*(1+q)))/Math.PI;
}
function horizontal(solid,cut) {
  const {lower,upper,height,radius}=solid.round;
  const z=Math.max(lower,Math.min(upper,cut.offset/cut.normal[2])), t=(upper-z)/height;
  const cone=solid.kind==='cone', r=cone?radius*t:radius;
  if (r===0) point(cut,[0,0,z]);
  else {
    const center=[0,0,z];
    cut.kind='circle';cut.name='圆';cut.curved=true;cut.circle={center,flat:flat(center,cut),radius:r};
    outline(cut,uniform.map(a=>[r*Math.cos(a),r*Math.sin(a),z]));
    cut.area=Math.PI*r*r;cut.perimeter=TAU*r;
  }
  const above=solid.volume*(cone?t**3:t);
  cut.positiveVolume=cut.normal[2]>0?above:solid.volume-above;
  cut.negativeVolume=cut.normal[2]>0?solid.volume-above:above;
}
function angled(solid,cut,tol) {
  const {radius:R,lower,upper,height:H}=solid.round, cone=solid.kind==='cone';
  const [nx,ny,w]=cut.normal, a=Math.hypot(nx,ny), cx=nx/a, cy=ny/a;
  const d=cut.offset, radius=t=>cone?R*(1-t):R;
  const z=t=>lower+t*H;
  const horizontalAt=t=>(d-w*z(t))/a;
  const xyz=(x,y,t)=>[cx*x-cy*y,cy*x+cx*y,z(t)];
  let lo=0,hi=1;
  // At height t the chord exists exactly when both linear inequalities a*r ± (d−w*z) >= 0 hold.
  for (const sign of [-1,1]) {
    let left=a*radius(0)+sign*(d-w*lower),right=a*radius(1)+sign*(d-w*upper);
    if (Math.abs(left)<=tol) left=0;
    if (Math.abs(right)<=tol) right=0;
    if (left<0 && right<0) return;
    if (left<0) lo=Math.max(lo,left/(left-right));
    if (right<0) hi=Math.min(hi,left/(left-right));
  }
  if (hi<lo-64*Number.EPSILON) return;
  const chord=t=>{
    const r=radius(t);
    const x=Math.max(-r,Math.min(r,horizontalAt(t)));
    const y=near(Math.abs(x),r,Math.max(solid.size,r))?0:Math.sqrt((r-x)*(r+x));
    return {x,y};
  };
  const ends=t=>{const {x,y}=chord(t);return [xyz(x,-y,t),xyz(x,y,t)];};
  const [b0,b1]=ends(lo),[t0,t1]=ends(hi);
  const yc=chord((lo+hi)/2).y;
  if ((hi-lo)*H<=tol) { point(cut,b0);return; }
  if (yc===0) {segment(cut,b0,t0);return;}

  if (!cone && Math.abs(w)<=64*Number.EPSILON) {
    polygon(cut,[b0,b1,t1,t0]);
    const q=d/(a*R);
    cut.positiveVolume=solid.volume*diskFraction(q);
    cut.negativeVolume=solid.volume*diskFraction(-q);
    return;
  }
  if (cone && Math.abs(d-w*upper)<=tol) {
    polygon(cut,[b0,b1,[0,0,upper]]);
    const q=(d-w*lower)/(a*R);
    cut.positiveVolume=solid.volume*diskFraction(q);
    cut.negativeVolume=solid.volume*diskFraction(-q);
    return;
  }

  // Parameterize the true curved boundary by height. Cosine spacing resolves both endpoints.
  const samples=128, left=[],right=[];
  let perimeter=0;
  const halfWidth=t=>chord(t).y;
  for (let i=0;i<=samples;i++) {
    const t=lo+(hi-lo)*(1-Math.cos(Math.PI*i/samples))/2;
    const [p,q]=ends(t);
    left.push(p);right.push(q);
    if (i>0) perimeter+=dist(left[i-1],p)+dist(right[i-1],q);
  }
  perimeter+=dist(b0,b1)+dist(t0,t1);
  if (dist(left[0],right[0])<=tol)right.shift();
  if (right.length && dist(left.at(-1),right.at(-1))<=tol)right.pop();
  outline(cut,left.concat(right.reverse()));
  const closedEllipse=chord(lo).y===0 && chord(hi).y===0;
  cut.kind='polygon'; cut.curved=true;cut.name=closedEllipse?'椭圆':'斜截面（含曲边）';
  cut.approximate=true;cut.perimeter=perimeter;
  // Composite Simpson integration. z is expressed as a fraction of height.
  const integrate=fn=>{
    let sum=0;
    for (let j=1;j<samples;j++) {
      const theta=Math.PI*j/samples;
      const t=lo+(hi-lo)*(1-Math.cos(theta))/2;
      sum+=(j%2?4:2)*fn(t)*Math.sin(theta);
    }
    return sum*(hi-lo)*Math.PI/(6*samples);
  };
  cut.area=closedEllipse?Math.PI*(hi-lo)*H/(2*a)*yc:integrate(halfWidth)*2*H/a;
  const fullVolume=(l,h)=>Math.PI*H*(h-l)*(radius(l)**2+radius(l)*radius(h)+radius(h)**2)/3;
  const tail=(l,h,sign)=>sign*(w*z((l+h)/2)-d)>0 ? fullVolume(l,h) : 0;
  let volumes=[1,-1].map(sign=>tail(0,lo,sign)+tail(hi,1,sign)+
    Math.PI*H*integrate(t=>radius(t)**2*diskFraction(sign*horizontalAt(t)/radius(t))));
  // Retain the smaller computed cap exactly and derive its complement from the analytic whole volume.
  if (volumes[0]<volumes[1]) volumes[1]=solid.volume-volumes[0];
  else volumes[0]=solid.volume-volumes[1];
  [cut.positiveVolume,cut.negativeVolume]=volumes;
}

function clipMesh(solid,cut,tol) {
  // Include every sample direction along the true cut, so cap, rim and ruled sides meet.
  const {radius,lower,upper}=solid.round;
  const angles=uniform.concat(cut.points.filter(p=>Math.hypot(p[0],p[1])>tol).map(p=>(Math.atan2(p[1],p[0])+TAU)%TAU));
  angles.sort((a,b)=>a-b);
  const unique=angles.filter((a,i)=>i===0||a-angles[i-1]>1e-11);
  if (TAU+unique[0]-unique.at(-1)<1e-11)unique.pop();
  const {vertices,faces}=mesh(solid.kind,radius,lower,upper,unique);
  const ds=vertices.map(p=>{const d=dot(p,cut.normal)-cut.offset;return Math.abs(d)<tol?0:d;});
  const seam=new Map();
  for (const ids of faces) {
    const pos=[],neg=[];
    for (let i=0;i<ids.length;i++) {
      const j=ids[i], k=ids[(i+1)%ids.length], p=vertices[j],q=vertices[k], dp=ds[j],dq=ds[k];
      if (dp>=0)pos.push(p);
      if (dp<=0)neg.push(p);
      if (dp===0)seam.set(j,p);
      if ((dp>0&&dq<0)||(dp<0&&dq>0)) {
        const key=Math.min(j,k)+':'+Math.max(j,k);
        if (!seam.has(key)) seam.set(key,p.map((x,k)=>x+(q[k]-x)*dp/(dp-dq)));
        pos.push(seam.get(key));neg.push(seam.get(key));
      }
    }
    if (pos.length>=3)cut.positive.push(pos);
    if (neg.length>=3)cut.negative.push(neg);
  }
  const cap=[...seam.values()];
  if (cap.length>=3) {
    const c=cap.reduce((out,p)=>out.map((v,i)=>v+p[i]/cap.length),[0,0,0]);
    const angle=p=>Math.atan2(dot(p,cut.v)-dot(c,cut.v),dot(p,cut.u)-dot(c,cut.u));
    cap.sort((a,b)=>angle(a)-angle(b));
    cut.negative.push(cap);cut.positive.push([...cap].reverse());
  }
}

export function cutRound(solid,cut) {
  const [min,max]=roundSupport(solid,cut.normal),d=cut.offset;
  const tol=128*Number.EPSILON*Math.max(solid.size,Math.abs(d));
  if (d>=min-tol && d<=max+tol) {
    if (Math.hypot(cut.normal[0],cut.normal[1])<=64*Number.EPSILON) horizontal(solid,cut);
    else angled(solid,cut,tol);
  }
  if (d<=min+tol || d>=max-tol) {
    const faces=solid.faces.map(ids=>ids.map(i=>solid.vertices[i]));
    if (d<=min+tol) {cut.positive=faces;cut.positiveVolume=solid.volume;cut.negativeVolume=0;}
    else {cut.negative=faces;cut.negativeVolume=solid.volume;cut.positiveVolume=0;}
  } else clipMesh(solid,cut,tol);
}
