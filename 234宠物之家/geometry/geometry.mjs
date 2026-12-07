import {angle, degrees, direction, distance, interceptedArc, onRing, ring, triangle} from './math.mjs?v=1';

const $ = id => document.getElementById(id);
const figure = $('figure'), drawing = $('drawing'), handles = $('handles');
const experiments = {
  circumcenter: {
    question:'三角形的外心总在三角形里面吗？',
    instruction:'把三角形从锐角拖成钝角，观察两条边的中垂线交于何处。',
    guide:'中垂线与外接圆',
    rule:'三条边的中垂线交于外心 O，O 到三个顶点的距离相等。锐角三角形的外心在内部，直角三角形的外心在斜边中点，钝角三角形的外心在外部。',
    names:['A','B','C'], points:[{x:120,y:265},{x:422,y:265},{x:256,y:58}]
  },
  bisector: {
    question:'两条边的长度变化，角平分线还会把角平分吗？',
    instruction:'拖动 B 或 C，比较 AD 两侧的角。再观察 D 是否总是 BC 的中点。',
    guide:'角平分线 AD',
    rule:'AD 平分 ∠BAC，所以 ∠BAD 与 ∠DAC 始终相等。D 在对边上的位置满足 BD/DC = AB/AC；当 AB = AC 时，D 是 BC 的中点。',
    names:['A','B','C'], points:[{x:145,y:72},{x:105,y:286},{x:442,y:245}]
  },
  inscribed: {
    question:'固定弦 AB，圆周角会随顶点 P 移动而改变吗？',
    instruction:'沿圆周拖动 P，先在同一段弧上移动，再越过 A 或 B。橙色弧表示 ∠APB 所对的弧。',
    guide:'所对的弧与半径',
    rule:'同弧所对的圆周角相等，圆周角是它所对弧的度数的一半。P 越过弦端后，所对的弧会换到另一侧，对应的两个圆周角互补。',
    names:['A','B','P'], points:[-2.56,-0.72,1.66].map(onRing)
  }
};
const state = new Map();
let mode, points, drag = null;
const textAngle = radians => degrees(radians).toFixed(1) + '°';
const clamp = (v,min,max) => Math.min(max,Math.max(min,v));

function svg(tag,attrs,layer=drawing) {
  const el = document.createElementNS('http://www.w3.org/2000/svg',tag);
  for (const [name,value] of Object.entries(attrs)) el.setAttribute(name,value);
  layer.append(el);
  return el;
}
const pos = p => p.x+','+p.y;
const path = (d,cls) => svg('path',{d,class:cls});
const line = (a,b,cls) => svg('line',{x1:a.x,y1:a.y,x2:b.x,y2:b.y,class:cls});
const circle = (p,r,cls) => svg('circle',{cx:p.x,cy:p.y,r,class:cls});
function fixedPoint(point, label) {
  circle(point,4,'fixed-dot');
  svg('text',{x:clamp(point.x+9,6,519),y:clamp(point.y-7,20,349)}).textContent=label;
}
function perpendicularBisector(a,b) {
  const mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
  const length=distance(a,b), dx=(a.y-b.y)/length*680,dy=(b.x-a.x)/length*680;
  line({x:mid.x-dx,y:mid.y-dy},{x:mid.x+dx,y:mid.y+dy},'aux');
}
function insetAngle(a,v,b,r) {
  const start=direction(v,a), end=direction(v,b);
  const p={x:v.x+r*Math.cos(start),y:v.y+r*Math.sin(start)};
  const q={x:v.x+r*Math.cos(end),y:v.y+r*Math.sin(end)};
  path('M'+pos(p)+' A'+r+' '+r+' 0 0 '+(Math.sin(end-start)>0?1:0)+' '+pos(q),'guide');
}
function drawTriangle(a,b,c,guides) {
  path('M'+pos(a)+' L'+pos(b)+' L'+pos(c)+' Z','surface');
  const result = triangle(a,b,c);
  if (!result) return {warning:'三个点重合或接近一条直线，请将一个点拖开。'};
  if (mode === 'bisector') {
    const d = result.foot;
    if (guides) {
      line(a,d,'accent');fixedPoint(d,'D');
      insetAngle(b,a,d,24);insetAngle(d,a,c,30);
    }
    return {reading:'∠BAD = '+textAngle(angle(b,a,d))+'　∠DAC = '+textAngle(angle(d,a,c))+
      '　BD/DC = '+(distance(b,d)/distance(d,c)).toFixed(2)};
  }
  const o=result.center, visible=o.x>=0 && o.x<=540 && o.y>=0 && o.y<=360;
  if (guides) {
    perpendicularBisector(a,b);perpendicularBisector(b,c);
    circle(o,distance(o,a),'guide');
    if (visible) fixedPoint(o,'O');
  }
  return {reading:result.kind+'三角形　最大内角 '+textAngle(result.maxAngle)+'　OA = OB = OC ≈ '+(distance(o,a)/30).toFixed(2)+' 格',
    warning:guides && !visible ? '外心 O 已移到画布外，试着把顶点向对边的远处拖动。' : ''};
}
function drawCircle(a,b,p,guides) {
  circle(ring,ring.r,'surface');
  path('M'+pos(a)+' L'+pos(p)+' L'+pos(b)+' Z','surface');
  const arc=interceptedArc(a,b,p);
  if (!arc) return {warning:'顶点与弦端需要分开，请沿圆周拖开重合的点。'};
  if (guides) {
    line(ring,a,'aux');line(ring,b,'aux');fixedPoint(ring,'O');
    path('M'+pos(a)+' A'+ring.r+' '+ring.r+' 0 '+(arc.size>Math.PI?1:0)+' '+arc.sweep+' '+pos(b),'accent');
    insetAngle(a,p,b,25);
  }
  return {reading:'∠APB = '+textAngle(arc.inscribed)+'　所对弧 AB = '+textAngle(arc.size)};
}
function render() {
  drawing.replaceChildren();
  const guides=$('guides').checked;
  const result=mode==='inscribed' ? drawCircle(...points,guides) : drawTriangle(...points,guides);
  Array.from(handles.children).forEach((g,i)=>g.setAttribute('transform','translate('+pos(points[i])+')'));
  $('readout').textContent=result.reading || '';
  $('readout').hidden=!$('measure').checked || !result.reading;
  $('warning').textContent=result.warning || '';
  $('warning').hidden=!result.warning;
}
function move(index,x,y) {
  if (mode==='inscribed') {
    if (Math.hypot(x-ring.x,y-ring.y)<1) return;
    points[index]=onRing(Math.atan2(y-ring.y,x-ring.x));
  } else points[index]={x:clamp(x,24,508),y:clamp(y,28,335)};
  render();
}
function nudge(event,index) {
  const arrows={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  const vector=arrows[event.key];
  if (!vector) return;
  event.preventDefault();
  const p=points[index], scale=event.shiftKey ? 4 : 1;
  if (mode==='inscribed') {
    const sign=vector[0] || vector[1];
    points[index]=onRing(direction(ring,p)+sign*scale*Math.PI/90);render();
  } else move(index,p.x+vector[0]*3*scale,p.y+vector[1]*3*scale);
}
function boardPoint(event) {
  const point=figure.createSVGPoint();
  point.x=event.clientX; point.y=event.clientY;
  return point.matrixTransform(figure.getScreenCTM().inverse());
}
function activate() {
  const key=location.hash.slice(1);
  mode=Object.hasOwn(experiments,key) ? key : 'circumcenter';
  const ex=experiments[mode];
  if (!state.has(mode)) state.set(mode,{points:ex.points.map(p=>({...p})),guides:true,measure:true});
  const current=state.get(mode);
  points=current.points;
  $('guides').checked=current.guides;$('measure').checked=current.measure;
  $('right').hidden=mode!=='circumcenter';
  $('question').textContent=ex.question;$('instruction').textContent=ex.instruction;
  $('move-tip').textContent=mode==='inscribed' ?
    '沿圆周拖动实心点，或用 Tab 选中点后按左右方向键沿圆周移动。' :
    '拖动实心点，或用 Tab 选中点后按方向键移动。';
  $('rule').textContent=ex.rule;$('guide-label').textContent=ex.guide;
  document.querySelector('.lab details').open=false;
  for (const link of document.querySelectorAll('.experiments a')) {
    if (link.hash==='#'+mode) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  handles.replaceChildren();drag=null;
  ex.names.forEach((name,index)=>{
    const g=svg('g',{class:'handle',tabindex:0,role:'group','aria-label':'可移动的点 '+name},handles);
    svg('circle',{r:36,class:'hit'},g);
    svg('circle',{r:8,class:'dot'},g);
    svg('text',{x:9,y:-12,'aria-hidden':'true'},g).textContent=name;
    g.onpointerdown=event=>{
      if(drag || event.button!==0) return;
      event.preventDefault();
      const at=boardPoint(event);
      // Large touch targets may overlap; select the point closest to the finger.
      const nearest=points.reduce((best,p,i)=>distance(p,at)<distance(points[best],at) ? i : best,index);
      drag={index:nearest,pointer:event.pointerId,dx:points[nearest].x-at.x,dy:points[nearest].y-at.y};
      figure.setPointerCapture(event.pointerId);handles.children[nearest].focus({preventScroll:true});
    };
    g.onkeydown=event=>nudge(event,index);
  });
  render();
}
figure.onpointermove=event=>{
  if (!drag || event.pointerId!==drag.pointer) return;
  const at=boardPoint(event);move(drag.index,at.x+drag.dx,at.y+drag.dy);
};
figure.onlostpointercapture=event=>{if(drag?.pointer===event.pointerId)drag=null;};
for (const id of ['guides','measure']) $(id).onchange=()=>{state.get(mode)[id]=$(id).checked;render();};
$('reset').onclick=()=>{state.delete(mode);activate();};
$('right').onclick=()=>{points.splice(0,3,{x:125,y:82},{x:125,y:270},{x:386,y:270});render();};
window.addEventListener('hashchange',activate);
activate();
document.querySelector('.lab').inert=false;
