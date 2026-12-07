import {drawPlant,drawClouds,drawSun} from './drawing.mjs';

const byId = id => document.getElementById(id);
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const sliders = [byId('lightSlider'),byId('co2Slider'),byId('tempSlider')];
const defaults = [60,420,25];
let light, co2, temp, rate;
let control = null;
let clock = 0, lastFrame = 0, frame = 0;
let paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function response(value, half) {
  // A saturating response, normalized to reach one at the slider maximum.
  return value * (1 + half) / (value + half);
}
function update() {
  [light,co2,temp] = sliders.map(input => Number(input.value));
  const thermal = Math.exp(-((temp - 25) ** 2) / (2 * 12 ** 2));
  rate = 100 * response(light / 100, .28) * response(co2 / 1200, .4) * thermal;
  byId('lightVal').value = light + '%';
  byId('co2Val').value = co2 + ' ppm';
  byId('tempVal').value = temp + ' °C';
  byId('rate').value = rate;
  byId('rateText').value = rate.toFixed(1) + '%';
  if (control) {
    const different = [light !== control.light, co2 !== control.co2, temp !== control.temp].filter(Boolean).length;
    const difference = Math.round((rate-control.rate)*10)/10;
    const comparison = difference > 0 ? '高 '+difference+' 个百分点' : difference < 0 ? '低 '+Math.abs(difference)+' 个百分点' : '相同';
    const hint = different > 1 ? '当前改变了多个条件。研究单个因素时，其他条件应与对照组一致。' : '';
    byId('comparison').textContent = '对照组为 '+control.light+'%、'+control.co2+' ppm、'+control.temp+' °C，速率 '+control.rate.toFixed(1)+'%。当前速率与对照组相比'+comparison+'。'+hint;
  } else {
    byId('comparison').textContent = '设定对照组后，可比较两组的速率差。';
  }
  draw();
}

const routes = [
  {name:'CO₂',color:'#dde0dd',points:[[65,173],[227,229]],offset:.1},
  {name:'H₂O',color:'#a6daf2',points:[[326,379],[299,346],[299,246],[245,230]],offset:.43},
  {name:'O₂',color:'#b7e6e6',points:[[362,230],[457,131]],offset:.7},
  {name:'糖类',color:'#f7c9a3',points:[[353,229],[305,246],[305,325]],offset:.8}
];
function drawRoute({name,color,points,offset}) {
  ctx.strokeStyle='rgba(46,90,81,.42)';
  ctx.lineWidth=1.5; ctx.setLineDash([4,5]); ctx.beginPath();
  points.forEach(([x,y],i)=>i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
  ctx.stroke(); ctx.setLineDash([]);
  const t=((clock+offset)%1)*(points.length-1);
  const i=Math.floor(t), f=t-i, [x,y]=points[i], [x2,y2]=points[i+1];
  const cx=x+(x2-x)*f, cy=y+(y2-y)*f;
  ctx.beginPath(); ctx.arc(cx,cy,17,0,2*Math.PI);
  ctx.fillStyle=color; ctx.fill(); ctx.strokeStyle='#365b4d'; ctx.stroke();
  ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.font='bold 14px system-ui,sans-serif';
  ctx.fillStyle='#233b30';ctx.fillText(name,cx,cy);
}
function draw() {
  const sky=ctx.createLinearGradient(0,0,0,450);
  const brightness=.55+.45*light/100;
  sky.addColorStop(0,`rgb(${Math.round(184*brightness)},${Math.round(225*brightness)},${Math.round(239*brightness)})`);
  sky.addColorStop(1,'#edf4de');
  ctx.fillStyle=sky; ctx.fillRect(0,0,600,450);
  drawClouds(ctx);
  if (light > 0) drawSun(ctx,light);
  drawPlant(ctx);
  if (rate > 0) routes.forEach(drawRoute);
}
function tick(now) {
  if (lastFrame && now-lastFrame<32) { frame=requestAnimationFrame(tick); return; }
  if (lastFrame) clock=(clock+Math.min(now-lastFrame,100)/1000*rate/100*.7)%1;
  lastFrame=now;
  draw();
  frame=requestAnimationFrame(tick);
}
function toggleAnimation() {
  cancelAnimationFrame(frame);
  lastFrame=0;
  byId('pause').textContent=paused ? '播放动画' : '暂停动画';
  if (!paused && !document.hidden) frame=requestAnimationFrame(tick);
}
sliders.forEach(input=>input.addEventListener('input',update));
byId('setBaseline').addEventListener('click',()=>{ control={light,co2,temp,rate}; update(); });
byId('reset').addEventListener('click',()=>{
  sliders.forEach((input,i)=>{ input.value=defaults[i]; });
  control=null; update();
});
byId('pause').addEventListener('click',()=>{ paused=!paused; toggleAnimation(); });
document.addEventListener('visibilitychange',toggleAnimation);
update();
toggleAnimation();
