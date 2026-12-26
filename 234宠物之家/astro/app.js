import * as A from './engine.js'
import {render,bodies} from './scene.js?v=dome1'
const $=s=>document.querySelector(s), view=$('#view'), day=86400000
const format=t=>new Date(+t+28800000).toISOString().slice(0,19).replace('T',' ')
const state={sky:false,yaw:-.5,pitch:.82,zoom:1,selected:3}
let t=Date.now(),run=2,prev=performance.now(),observer,dirty=true,updated=0
const cities={长沙:[28.23,112.94],北京:[39.9,116.4],上海:[31.23,121.47],广州:[23.13,113.26],深圳:[22.54,114.06],成都:[30.57,104.07],武汉:[30.59,114.3],重庆:[29.56,106.55],西安:[34.34,108.94],杭州:[30.27,120.15],南京:[32.06,118.8],天津:[39.13,117.2],郑州:[34.75,113.62],合肥:[31.82,117.23],昆明:[25.04,102.71],哈尔滨:[45.8,126.53],乌鲁木齐:[43.82,87.62],拉萨:[29.65,91.13],香港:[22.32,114.17],台北:[25.03,121.56],自定义:null}
const city=$('#city'),lat=$('#lat'),lon=$('#lon')
for(const name in cities)city.add(new Option(name,name))
function locate(){
 observer=new A.Observer(+lat.value,+lon.value,0)
 dirty=true
}
city.onchange=()=>{if(cities[city.value])[lat.value,lon.value]=cities[city.value];locate()}
city.onchange()
for(const input of [lat,lon]) input.onchange=()=>{
 if(!input.value||!input.validity.valid){input.value=input===lat?observer.latitude:observer.longitude;return}
 city.value='自定义';locate()
}
const redraw=[]
function key(parent,name,fn,on){
 const el=document.createElement('canvas')
 $(parent).append(el);el.tabIndex=0;el.setAttribute('role','button');el.setAttribute('aria-label',name)
 let held=null
 function draw(){
  let w=el.clientWidth,h=el.clientHeight,d=Math.min(devicePixelRatio,3)
  el.width=w*d;el.height=h*d
  let c=el.getContext('2d'),active=on?.()
  if(on)el.setAttribute('aria-pressed',String(active))
  c.scale(d,d);c.fillStyle=held!==null?'#f3cc91':active?'#8ce5da':'#203451';c.fillRect(0,0,w,h)
  c.fillStyle=active||held!==null?'#071827':'#edf6ff';c.textAlign='center';c.textBaseline='middle';c.font='bold 14px system-ui';c.fillText(name,w/2,h/2,w-5)
 }
 const reset=()=>{held=null;draw()}
 const act=()=>{fn();dirty=true;redraw.forEach(f=>f())}
 el.onpointerdown=e=>{if(held===null&&!e.button){held=e.pointerId;el.setPointerCapture(held);draw()}}
 el.onpointerup=e=>{if(held===e.pointerId){reset();if(document.elementFromPoint(e.clientX,e.clientY)===el)act()}}
 el.onpointercancel=el.onlostpointercapture=e=>{if(e.pointerId===held)reset()}
 el.onblur=reset;window.addEventListener('blur',reset)
 el.oncontextmenu=e=>e.preventDefault()
 el.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat){held=e.key;draw()}}}
 el.onkeyup=e=>{if(e.key===held){reset();act()}}
 el.onclick=e=>{if(!e.detail)act()}
 new ResizeObserver(draw).observe(el);redraw.push(draw)
}
const walking=new Set()
function home(sky){
 walking.clear()
 Object.assign(state,{sky,yaw:sky?0:-.5,pitch:sky?.38:.82,zoom:1,east:0,north:0,target:null})
}
function walk(right,forward){
 const a=state.yaw
 state.east+=right*Math.cos(a)+forward*Math.sin(a)
 state.north+=forward*Math.cos(a)-right*Math.sin(a)
 const k=Math.max(1,Math.hypot(state.east,state.north)/12)
 state.east/=k;state.north/=k;dirty=true
}
if(location.hash==='#sky')home(true)
key('nav','太阳系',()=>home(false),()=>!state.sky)
key('nav','本地星空',()=>home(true),()=>state.sky)
key('nav','复位',()=>home(state.sky))
for(const [n,v] of [['倒放',-1],['暂停',0],['播放',1],['现在',2]])key('#controls',n,()=>{run=v;if(v===2)t=Date.now()},()=>run===v)
function zoom(f){state.zoom=Math.max(.5,Math.min(6,state.zoom*f));dirty=true}
key('#controls','缩小',()=>zoom(.8));key('#controls','放大',()=>zoom(1.25))
$('#date').onchange=e=>{
 if(!e.target.value||!e.target.validity.valid){e.target.value=format(t).slice(0,16).replace(' ','T');return}
 t=Date.parse(e.target.value+'+08:00');run=0;dirty=true;redraw.forEach(f=>f())
}
const points=new Map()
let tap,hits=[]
function rotate(x,y){
 if(state.sky){
  const rate=1/(Math.max(view.clientHeight*.62,view.clientWidth*.32)*state.zoom)
  state.yaw-=x*rate
  state.pitch=Math.max(-.55,Math.min(Math.PI/2,state.pitch+y*rate))
  dirty=true;return
 }
 state.yaw+=x*.009;state.pitch=Math.max(-1.5,Math.min(1.5,state.pitch+y*.008));dirty=true}
view.onpointerdown=e=>{
 view.focus({preventScroll:true});view.setPointerCapture(e.pointerId);points.set(e.pointerId,e);tap=points.size===1?e:null
}
const dist=(a,b)=>Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
view.onpointermove=e=>{
 const old=points.get(e.pointerId);if(!old)return
 if(tap&&dist(tap,e)>5)tap=null
 const other=[...points.values()].find(p=>p!==old)
 if(other){
  if(state.sky)walk((e.clientX-old.clientX)*.016,(old.clientY-e.clientY)*.016)
  zoom(dist(e,other)/Math.max(1,dist(old,other)))
 }
 else rotate(e.clientX-old.clientX,e.clientY-old.clientY)
 points.set(e.pointerId,e)
}
view.onpointerup=e=>{
 if(tap&&tap.pointerId===e.pointerId){
 const h=hits.map(([x,y,i])=>[Math.hypot(x-e.offsetX,y-e.offsetY),i]).sort((a,b)=>a[0]-b[0])[0]
 if(state.sky){state.target=h&&h[0]<18?h[1]:null;dirty=true}
 else if(h&&h[0]<28){state.selected=h[1];dirty=true}
 }
 points.delete(e.pointerId);tap=null
}
view.onlostpointercapture=view.onpointercancel=e=>{points.delete(e.pointerId);tap=null}
function clear(){walking.clear();points.clear();tap=null;dirty=true}
window.addEventListener('blur',clear);window.addEventListener('orientationchange',clear)
view.oncontextmenu=e=>e.preventDefault()
view.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.001))}
view.onblur=clear
view.onkeyup=e=>walking.delete(e.code)
view.onkeydown=e=>{
 if(state.sky){
  if(['KeyW','KeyA','KeyS','KeyD'].includes(e.code)){walking.add(e.code);e.preventDefault();return}
  if(e.key==='Enter'||e.key==='Escape'){state.target=e.key==='Enter'?state.center:null;dirty=true;e.preventDefault();return}
 }
 const d={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key]
 if(!state.sky&&/^[0-8]$/.test(e.key)){state.selected=+e.key;dirty=true}
 else if(d)rotate(...(state.sky?d.map(v=>-v*2):d));else if('+-='.includes(e.key))zoom(e.key==='-'?.8:1.25);else return
 e.preventDefault()
}
new ResizeObserver(clear).observe(view)
let stamp='',solar,lunar
function forecast(date){
 const iso=format(date).slice(0,10),start=new Date(iso+'T00:00:00+08:00')
 const id=[iso,observer.latitude,observer.longitude].join()
 if(stamp!==id){
  stamp=id
  for(const dir of [1,-1]){
   const event=A.SearchRiseSet('Sun',observer,dir,start,1)
   $(dir===1?'#rise':'#set').textContent=event?format(event.date).slice(11,16):'—'
  }
 }
 const kind={partial:'偏食',total:'全食',annular:'环食',penumbral:'半影食'}
 if(!solar||solar.obs!==observer||date<solar.start||date>solar.peak){
  const e=A.SearchLocalSolarEclipse(date,observer)
  solar={obs:observer,start:date,peak:e.peak.time.date,kind:e.kind}
 }
 if(!lunar||date<lunar.start||date>lunar.peak){
  const e=A.SearchLunarEclipse(date);lunar={start:date,peak:e.peak.date,kind:e.kind}
 }
 const q=A.Equator('Moon',lunar.peak,observer,true,true)
 const up=A.Horizon(lunar.peak,observer,q.ra,q.dec,'normal').altitude>0
 $('#events').innerHTML='本地日'+kind[solar.kind]+' · '+format(solar.peak).slice(0,16)+'<br>'+(lunar.kind==='penumbral'?'半影月食':'月'+kind[lunar.kind])+' · '+format(lunar.peak).slice(0,16)+'<br><small>食甚时月亮在地平线'+(up?'上':'下')+'方</small>'
}
function moon(date){
 const a=A.MoonPhase(date),k=Math.cos(a*Math.PI/180)
 const names=['新月','娥眉月','上弦月','盈凸月','满月','亏凸月','下弦月','残月']
 const i=Math.floor(a/90),r=a%90
 $('#phase').textContent=names[(2*i+(r<6?0:r>84?2:1))%8]+' · 照亮 '+(A.Illumination('Moon',date).phase_fraction*100).toFixed(1)+'%'
 const c=$('#moon').getContext('2d')
 c.clearRect(0,0,124,124);c.fillStyle='#273851';c.beginPath();c.arc(62,62,57,0,7);c.fill()
 c.fillStyle='#ffeac0'
 for(let y=-56;y<=56;y++){
  const x=Math.sqrt(57*57-y*y);c.fillRect(62+(a<180?k*x:-x),62+y,x*(1-k),1)
 }
}
let lastForecast=0
function frame(now){
 const dt=Math.min(now-prev,250);prev=now
 if(state.sky&&walking.size){
  const speed=Math.min(50,dt)*.003
  walk((walking.has('KeyD')-walking.has('KeyA'))*speed,(walking.has('KeyW')-walking.has('KeyS'))*speed)
 }
 if(run===2)t=Date.now();else t+=dt*run*Number($('#speed').value)
 if(t<Date.parse('1899-12-31T16:00Z')||t>Date.parse('2100-12-31T15:59:59Z')){
 t=Math.max(Date.parse('1899-12-31T16:00Z'),Math.min(t,Date.parse('2100-12-31T15:59:59Z')));run=0;dirty=true;redraw.forEach(f=>f())
 }
 if(dirty||run&&now-updated>(run===2?500:50)){
 const date=new Date(t)
 $('#time').textContent=format(date)
 if(document.activeElement!==$('#date'))$('#date').value=format(date).slice(0,16).replace(' ','T')
 if(dirty||now-lastForecast>300){forecast(date);moon(date);lastForecast=now}
 hits=render(view,state,date,observer)
 $('#hint').textContent=state.sky?'拖动转头 · 双指移动或缩放 · 点选星体':'拖动旋转 · 双指缩放 · 点选行星或按 0–8'
 $('#title').textContent=state.sky?'地面观星':bodies[state.selected][1]
 $('#detail').textContent=state.info
 $('#note').textContent=state.sky?'点击画面后用 WASD 行走，方向键转头，回车选星，Esc 取消。北为 0°，东为 90°，高度每格 15°。全天显示恒星位置，未模拟日光、天气与光污染。':'行星大小和轨道间距为示意，方向取自星历。距离单位 AU 为日地平均距离。'
 updated=now;dirty=false
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
