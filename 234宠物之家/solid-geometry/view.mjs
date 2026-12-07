import {cutSolid} from './math.mjs?v=1';

const NS = 'http://www.w3.org/2000/svg';
const TEAL = '#235d59', ORANGE = '#a74616', BLUE = '#215f95', VIOLET = '#74529a';
const INSERT = '#ac3f68';
const ZERO = [0, 0, 0], DEG = Math.PI / 180;
const add = (a, b, t = 1) => a.map((x, i) => x + t * b[i]);
const dot = (a, b) => window.JXG.Math.innerProduct(a, b);
const sub = (a, b) => add(a, b, -1);
const cross = (a, b) => window.JXG.Math.crossProduct(a, b);
const norm = a => Math.hypot(...a);
const round = n => Math.round(n * 100) / 100;
const mean = a => a[0].map((_, i) => a.reduce((s, p) => s + p[i], 0) / a.length);
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const vertexName = i => 'P' + '₁₂₃₄₅₆₇₈₉'[i];

function el(parent, tag, attrs, text) {
  const node = document.createElementNS(NS, tag);
  for (const [key, val] of Object.entries(attrs)) node.setAttribute(key, val);
  if (text !== undefined) node.textContent = text;
  parent.append(node);
  return node;
}
function path(points, closed = true) {
  if (!points.length) return '';
  return 'M' + points.map(p => round(p[0]) + ' ' + round(p[1])).join('L') + (closed ? 'Z' : '');
}
function drawPath(group, points, attrs, closed = true) {
  return el(group, 'path', {d:path(points, closed), 'stroke-linejoin':'round', ...attrs});
}
function dotMark(group, p, color, size = 3) {
  el(group, 'circle', {cx:p[0], cy:p[1], r:size, fill:color, stroke:'#fffdf7', 'stroke-width':1.2});
}
function label(group, p, text, color, attrs = {}) {
  return el(group, 'text', {x:p[0], y:p[1], fill:color, 'font-size':12, 'font-weight':650,
    'paint-order':'stroke', stroke:'#fffef9', 'stroke-width':3, 'stroke-linejoin':'round', ...attrs}, text);
}
function pointsOnCircle(center, u, v, r, count = 64) {
  return Array.from({length:count}, (_, i) => {
    const t = 2 * Math.PI * i / count;
    return add(add(center, u, r * Math.cos(t)), v, r * Math.sin(t));
  });
}
function frame(svg) {
  const {width, height} = svg.getBoundingClientRect();
  const w = Math.max(1, width || 420), h = Math.max(1, height || 310);
  svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
  const g = document.createDocumentFragment();
  return {w, h, g, finish:() => svg.replaceChildren(g)};
}
function tags(group, items, center, bounds) {
  const occupied = [];
  for (const {p, name, color} of items) {
    const angle = Math.atan2(p[1] - center[1], p[0] - center[0]);
    let spot;
    for (const delta of [0, .85, -.85, 1.65, -1.65, Math.PI]) {
      const dx = Math.cos(angle + delta), dy = Math.sin(angle + delta);
      spot = [clamp(p[0] + 12 * dx, 12, bounds.w - 14), clamp(p[1] + 11 * dy + 4, 14, bounds.h - 5)];
      if (!occupied.some(other => Math.abs(spot[0] - other[0]) < 20 && Math.abs(spot[1] - other[1]) < 13)) break;
    }
    occupied.push(spot);
    label(group, spot, name, color, {'text-anchor':'middle'});
  }
}

function drawFlat(svg, solid, section, opts) {
  const f = frame(svg), {w,h,g} = f;
  if (!section || section.kind === 'empty') {
    label(g, [w/2,h/2], section ? '截平面与立体没有公共点' : '三点须互异且不共线', '#61756f', {'text-anchor':'middle'});
    f.finish();
    return;
  }
  // Keep one scale across parallel slices of the same solid so shrinking sections visibly shrink.
  const extents = [section.u, section.v].map(axis => {
    if (solid.sphere) {const c=dot(solid.sphere.center,axis), r=solid.sphere.radius; return [c-r,c+r];}
    const coords = solid.vertices.map(p => dot(p,axis));
    return [Math.min(...coords),Math.max(...coords)];
  });
  const [x,y] = extents;
  const sc = Math.min(Math.max(1,w-54)/(x[1]-x[0] || 1), Math.max(1,h-65)/(y[1]-y[0] || 1));
  const cx = (x[0]+x[1])/2, cy = (y[0]+y[1])/2;
  const toScreen = q => [w/2 + (q[0]+dot(section.origin,section.u)-cx)*sc,
    (h-10)/2 - (q[1]+dot(section.origin,section.v)-cy)*sc];
  const pts = section.flat.map(toScreen);
  const sectionCircle = section.circle;
  if (section.kind === 'circle' && sectionCircle) {
    const p = toScreen(sectionCircle.flat), r = sectionCircle.radius*sc;
    el(g,'circle',{'data-shape':'section',cx:p[0],cy:p[1],r,fill:'#fff0d9',stroke:ORANGE,'stroke-width':2});
    drawPath(g,[p,[p[0]+r,p[1]]],{fill:'none',stroke:ORANGE,'stroke-dasharray':'4 3'},false);
    dotMark(g,p,ORANGE);
    if (opts.showLabels) label(g,[p[0]+4,p[1]-6],'O',ORANGE);
  } else if (pts.length) {
    if (pts.length>1) drawPath(g,pts,{'data-shape':'section',fill:pts.length>2?'#fbead2':'none',stroke:ORANGE,'stroke-width':2.1},pts.length>2);
    if (opts.showIncircle && section.incircle) {
      const circle=section.incircle, c=toScreen(circle.flat), r=circle.radius*sc;
      el(g,'circle',{'data-shape':'incircle',cx:c[0],cy:c[1],r,fill:'#dfebf7','fill-opacity':.64,stroke:BLUE,'stroke-width':1.9});
      pts.forEach((a,i)=>{
        const b=pts[(i+1)%pts.length], dx=b[0]-a[0],dy=b[1]-a[1], len=dx*dx+dy*dy;
        if (!len) return;
        const t=clamp(((c[0]-a[0])*dx+(c[1]-a[1])*dy)/len,0,1);
        const foot=[a[0]+t*dx,a[1]+t*dy];
        if (i===0) drawPath(g,[c,foot],{fill:'none',stroke:BLUE,'stroke-dasharray':'4 3'},false);
        dotMark(g,foot,BLUE,2.7);
      });
      dotMark(g,c,BLUE,2.8);
      if (opts.showLabels && r>14) label(g,[c[0]+5,c[1]-5],'I',BLUE);
    }
    pts.forEach(p=>dotMark(g,p,ORANGE,3.1));
    if (opts.showLabels) tags(g,pts.map((p,i)=>({p,name:vertexName(i),color:ORANGE})),mean(pts),f);
  }
  const inner = opts.insertedBall && opts.insertedSection;
  if (inner && inner.kind !== 'empty') {
    const relative = sub(inner.center, section.origin);
    const [sx,sy] = toScreen([dot(relative,section.u), dot(relative,section.v)]);
    if (inner.kind === 'circle') {
      el(g,'circle',{'data-shape':'inserted-section','data-kind':'circle',cx:sx,cy:sy,r:inner.radius*sc,
        fill:'none',stroke:INSERT,'stroke-width':2.3,'stroke-dasharray':'7 4'});
      drawPath(g,[[sx-3.5,sy],[sx+3.5,sy]],{stroke:INSERT,'stroke-width':1.3},false);
      drawPath(g,[[sx,sy-3.5],[sx,sy+3.5]],{stroke:INSERT,'stroke-width':1.3},false);
    } else if (inner.kind === 'point') {
      el(g,'circle',{'data-shape':'inserted-section','data-kind':'point',cx:sx,cy:sy,r:3.6,fill:INSERT,stroke:'#fff','stroke-width':1.4});
    }
  }
  const maxUnits = Math.min(w*.27,110)/sc, power = 10**Math.floor(Math.log10(maxUnits));
  const unit = Number(((maxUnits>=5*power?5:maxUnits>=2*power?2:1)*power).toPrecision(3));
  const end = 13 + unit*sc;
  drawPath(g,[[13,h-15],[end,h-15]],{stroke:'#637870',fill:'none','stroke-width':1.5},false);
  for (const xx of [13,end]) drawPath(g,[[xx,h-18],[xx,h-12]],{stroke:'#637870',fill:'none'},false);
  label(g,[end+5,h-11],unit+' 单位','#53685e',{'font-size':11,'font-weight':500});
  f.finish();
}

function camera(yaw,pitch,w,h,solid,display) {
  const az=yaw*DEG, el=pitch*DEG, ca=Math.cos(az), sa=Math.sin(az), ce=Math.cos(el), se=Math.sin(el);
  const right=[-sa,ca,0], up=[-se*ca,-se*sa,ce], eye=[ce*ca,ce*sa,se];
  const matrix=[right,up,eye], span=Math.min(w-38,h-28);
  const scale=Math.max(1,span)/((display==='split'?2.84:2.19)*solid.size);
  function project(world) {
    const [x,y,z]=window.JXG.Math.matVecMult(matrix,world);
    return [w/2+scale*x,h/2-scale*y,z];
  }
  return {scale, eye, right, up, project};
}
function triad(group,cam,h) {
  const origin=[29,h-26];
  for (const [i,axis] of [[0,'x'],[1,'y'],[2,'z']]) {
    const end=[origin[0]+18*cam.right[i],origin[1]-18*cam.up[i]];
    drawPath(group,[origin,end],{stroke:'#72847b',fill:'none','stroke-width':1.25},false);
    label(group,[end[0]+(end[0]-origin[0])*.25,end[1]+(end[1]-origin[1])*.25+3],axis,'#5b6d64',
      {'font-size':10,'text-anchor':'middle'});
  }
}
function shade(normal,cam,ball) {
  const f=clamp(.52+.31*dot(normal,cam.up)-.21*dot(normal,cam.right)+.12*dot(normal,cam.eye),0,1);
  const a=ball?[82,138,133]:[116,164,151], b=ball?[217,236,220]:[222,239,222];
  return 'rgb('+a.map((c,i)=>Math.round(c+(b[i]-c)*f)).join(',')+')';
}
function paintFaces(group,faces,shift,cam,section,ball) {
  const painted=[];
  const project=p=>cam.project(add(p,shift));
  for (const face of faces) {
    if (face.length<3) continue;
    let n=cross(sub(face[1],face[0]),sub(face[2],face[0])), len=norm(n);
    if (len<1e-10) continue;
    n=n.map(c=>c/len);
    if (dot(n,cam.eye)<1e-8) continue;
    const cap=section && (section.kind==='polygon'||section.kind==='circle') &&
      face.every(p=>Math.abs(dot(section.normal,p)-section.offset)<1e-7);
    const color=cap?'#f4bd77':shade(n,cam,ball);
    painted.push({pts:face.map(project), depth:dot(mean(face),cam.eye), color, cap});
  }
  painted.sort((a,b)=>a.depth-b.depth);
  for (const {pts,color,cap} of painted) drawPath(group,pts,{'data-shape':cap?'cap':'face',fill:color,
    stroke:cap?ORANGE:ball?color:'#4c766b', 'stroke-width':cap?1.8:ball?.7:1.35});
}
function drawWholePoly(group,solid,cam) {
  const faces=solid.faces.map(indices=>indices.map(i=>solid.vertices[i]));
  paintFaces(group,faces,ZERO,cam,null,false);
  // In the transparent whole view, hidden edges remain readable as dashed construction lines.
  const visibleEdges=new Set();
  solid.faces.forEach(ids=>{
    const [a,b,c]=ids.map(i=>solid.vertices[i]);
    if(dot(cross(sub(b,a),sub(c,a)),cam.eye)<=0) return;
    ids.forEach((i,k)=>{const j=ids[(k+1)%ids.length];visibleEdges.add(Math.min(i,j)+','+Math.max(i,j));});
  });
  for (const [a,b] of solid.edges) {
    if(visibleEdges.has(Math.min(a,b)+','+Math.max(a,b))) continue;
    drawPath(group,[cam.project(solid.vertices[a]),cam.project(solid.vertices[b])],
      {fill:'none',stroke:'#5e8176','stroke-dasharray':'4 4','stroke-width':1.15},false);
  }
}
function drawBall(group, ball, cam, color) {
  const outer=color===TEAL, inserted=color===INSERT;
  const {center,radius}=ball, pos=cam.project(center), r=cam.scale*radius;
  el(group,'circle',{'data-shape':inserted?'inserted-ball':outer?'solid-ball':'insphere',cx:pos[0],cy:pos[1],r,
    fill:inserted?'#f4b4c8':outer?'#bbd6c7':'#d9c9e9',
    'fill-opacity':outer?.9:.38,stroke:color,'stroke-width':inserted?2:1.6,'stroke-dasharray':inserted?'8 3':'none'});
  for(const [u,v] of [[[1,0,0],[0,1,0]],[[0,1,0],[0,0,1]]]){
    const ring=pointsOnCircle(center,u,v,radius,64);
    let front='', back='';
    ring.forEach((a,i)=>{
      const b=ring[(i+1)%ring.length], seg=path([cam.project(a),cam.project(b)],false);
      if(dot(sub(a,center),cam.eye)>=0)front+=seg;
      else if (i%3===0)back+=seg;
    });
    el(group,'path',{d:front,fill:'none',stroke:color,'stroke-width':.9,opacity:.65});
    el(group,'path',{d:back,fill:'none',stroke:color,'stroke-width':.8,opacity:.48});
  }
  if(!outer) dotMark(group,pos,color,2.8);
}
function renderInsidePiece(group,piece,shift,cam,color) {
  // Paint just the visible envelope, keeping the original solid's edges readable through the cut ball.
  const paths=[];
  for(const face of piece) {
    if(face.length<3)continue;
    const normal=cross(sub(face[1],face[0]),sub(face[2],face[0]));
    if(dot(normal,cam.eye)<=0)continue;
    paths.push(path(face.map(p=>cam.project(add(p,shift)))));
  }
  if(paths.length)el(group,'path',{'data-shape':color===INSERT?'inserted-ball':'insphere',
    d:paths.join(''),fill:color,opacity:color===INSERT?.38:.26,stroke:color,'stroke-width':.55});
}

function drawSolid(svg,solid,section,opts,angles,interiors) {
  const f=frame(svg),{g,w,h}=f;
  const mode=section?opts.display:'whole', cam=camera(...angles,w,h,solid,mode);
  const n=section?.normal || [0,0,1], both=!!(section?.positive?.length && section?.negative?.length);
  const separation=both && mode==='split' ? solid.size*.34 : 0;
  const shifted=sign=>n.map(a=>a*separation*sign);
  const screen=(p,sign=0)=>cam.project(add(p,shifted(sign)));
  const range=section?dot(n,cam.eye):0;
  const capSide=mode==='positive'?1:mode==='negative'?-1:mode==='split' && both?(range>0?-1:1):0;
  const tags3d=[];
  let sectionLayer=g;
  if(mode==='whole'){
    if(solid.sphere)drawBall(g,solid.sphere,cam,TEAL);
    else drawWholePoly(g,solid,cam);
    if(section){
      const r=solid.size*.94;
      const plane=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>screen(add(add(section.origin,section.u,x*r),section.v,y*r)));
      drawPath(g,plane,{fill:'#efb96b','fill-opacity':.12,stroke:'#bd845a','stroke-dasharray':'5 4','stroke-width':.92});
    }
    if(opts.showInsphere && solid.insphere)drawBall(g,solid.insphere,cam,VIOLET);
    if(opts.insertedBall)drawBall(g,opts.insertedBall,cam,INSERT);
  }else{
    const order=range>=0?[-1,1]:[1,-1];
    const halves=mode==='split'?order:[mode==='positive'?1:-1];
    for(const sign of halves){
      const index=sign===1?'positive':'negative', faces=section[index];
      if(!faces.length)continue;
      paintFaces(g,faces,shifted(sign),cam,section,!!solid.sphere);
      for(const {slice,color} of interiors)renderInsidePiece(g,slice[index],shifted(sign),cam,color);
      // The near half must occlude the far half's section outline as well as its cap.
      if(mode==='split' && sign===capSide) sectionLayer=el(g,'g',{});
    }
    if(halves.length===1 && !section[halves[0]===1?'positive':'negative'].length){
      label(g,[w/2,h/2],'这一侧没有立体部分','#626e66',{'text-anchor':'middle'});
    }
  }
  const retained = mode==='positive'?section.positive.length:mode==='negative'?section.negative.length:true;
  if(section && retained && section.kind!=='empty'){
    const pts=section.points.map(p=>screen(p,capSide));
    const facing=mode==='whole'||mode==='split'||-capSide*range>=0;
    if(pts.length>1)drawPath(sectionLayer,pts,{'data-shape':'section',fill:mode==='whole'&&pts.length>2?'#f4b86b':'none',
      'fill-opacity':.51,stroke:ORANGE,'stroke-width':facing?2.35:1.4,'stroke-dasharray':facing?'none':'4 4'},pts.length>2);
    if(opts.showIncircle && section.incircle){
      const ring=pointsOnCircle(section.incircle.center,section.u,section.v,section.incircle.radius).map(p=>screen(p,capSide));
      drawPath(sectionLayer,ring,{fill:'none',stroke:BLUE,'stroke-width':1.7,'stroke-dasharray':facing?'none':'3 3'});
      dotMark(sectionLayer,screen(section.incircle.center,capSide),BLUE,2.6);
    }
    const inner=opts.insertedBall && opts.insertedSection;
    if(inner?.kind==='circle'){
      const ring=pointsOnCircle(inner.center,section.u,section.v,inner.radius).map(p=>screen(p,capSide));
      drawPath(sectionLayer,ring,{fill:'none',stroke:INSERT,'stroke-width':2.1,'stroke-dasharray':'7 4'});
    }else if(inner?.kind==='point'){
      dotMark(sectionLayer,screen(inner.center,capSide),INSERT,3.6);
    }
    if(section.kind!=='circle'){
      pts.forEach((p,i)=>{
        dotMark(sectionLayer,p,ORANGE,2.8);
        if(opts.showLabels)tags3d.push({p,name:vertexName(i),color:ORANGE});
      });
    }
  }
  if(opts.showLabels){
    solid.vertices.forEach((p,i)=>{
      const t=section?dot(p,n)-section.offset:0;
      if((mode==='positive'&&t< -1e-7)||(mode==='negative'&&t>1e-7))return;
      const pos=screen(p,Math.abs(t)<1e-7?capSide:Math.sign(t));
      if(!tags3d.some(o=>Math.hypot(pos[0]-o.p[0],pos[1]-o.p[1])<4))
        tags3d.push({p:pos,name:solid.labels[i],color:TEAL});
    });
  }
  (opts.definingPoints||[]).forEach((p,i)=>{
    const at=screen(p,capSide);
    dotMark(g,at,VIOLET,4);
    tags3d.push({p:at,name:['M','N','Q'][i],color:VIOLET});
  });
  tags(g,tags3d,[w/2,h/2],f);
  triad(g,cam,h);
  f.finish();
}
export function createViews(svg3d,svg2d) {
  let yaw=-31,pitch=27,scene=null,drag=null,paintRequest=0;
  function repaint(){
    if(!scene)return;
    drawSolid(svg3d,scene.solid,scene.section,scene.opts,[yaw,pitch],scene.interiors);
  }
  function schedule(){
    if(!paintRequest)paintRequest=requestAnimationFrame(()=>{paintRequest=0;repaint();});
  }
  function rotate(dx,dy){yaw=(yaw+dx)%360;pitch=clamp(pitch+dy,-89,89);repaint();}
  svg3d.style.touchAction='none';svg3d.style.cursor='grab';
  svg3d.setAttribute('tabindex','0');
  svg3d.addEventListener('pointerdown',e=>{
    if(drag || !e.isPrimary || e.button!==0)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};svg3d.setPointerCapture(e.pointerId);svg3d.style.cursor='grabbing';
    e.preventDefault();svg3d.focus({preventScroll:true});
  });
  svg3d.addEventListener('pointermove',e=>{
    if(!drag || drag.id!==e.pointerId)return;
    yaw=(yaw-(e.clientX-drag.x)*.45)%360;pitch=clamp(pitch+(e.clientY-drag.y)*.45,-89,89);
    drag.x=e.clientX;drag.y=e.clientY;schedule();
  });
  const release=e=>{if(drag?.id===e.pointerId){drag=null;svg3d.style.cursor='grab';}};
  svg3d.addEventListener('pointerup',release);svg3d.addEventListener('pointercancel',release);svg3d.addEventListener('lostpointercapture',release);
  svg3d.addEventListener('keydown',e=>{
    const change={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,10],ArrowDown:[0,-10]}[e.key];
    if(change){e.preventDefault();rotate(...change);}
  });
  new ResizeObserver(()=>{
    if(scene){repaint();drawFlat(svg2d,scene.solid,scene.section,scene.opts);}
  }).observe(svg3d);
  new ResizeObserver(()=>{if(scene)drawFlat(svg2d,scene.solid,scene.section,scene.opts);}).observe(svg2d);
  return {render(solid,section,opts){
    const interiors=[];
    if(section && opts.display!=='whole'){
      for(const [sphere,color] of [[opts.showInsphere && solid.insphere,VIOLET],[opts.insertedBall,INSERT]]){
        if(!sphere)continue;
        const slice=cutSolid({sphere,volume:4*Math.PI*sphere.radius**3/3},section.normal,section.offset);
        interiors.push({slice,color});
      }
    }
    scene={solid,section,opts,interiors};repaint();drawFlat(svg2d,solid,section,opts);
  },rotate,reset(){yaw=-31;pitch=27;repaint();}};
}
