function loop(draw){
 let active=true,last=0
 function step(t){
  if(active&&t-last>24){draw(t,Math.min(60,t-last));last=t}
  requestAnimationFrame(step)
 }
 requestAnimationFrame(step)
 return ()=>{active=!active;return active}
}
function pause(key,toggle){
 const k=key('暂停',()=>{const label=toggle()?'暂停':'继续';k.update({label,ariaLabel:label})})
}
function fit(screen,out){
 const w=screen.classList.contains('big')?innerWidth:screen.clientWidth
 const h=screen.classList.contains('big')?innerHeight:Math.max(220,w*.62)
 const d=Math.min(2,devicePixelRatio)
 if(out.width!==Math.round(w*d)||out.height!==Math.round(h*d)){out.width=Math.round(w*d);out.height=Math.round(h*d)}
 return [out.width,out.height,d]
}
export function led({field,range,key,fullscreen,c,out,screen}){
 const text=field('举牌文字','text','今天也要开心呀！',{maxLength:120})
 const style=field('效果',['霓虹','彩虹','呼吸','点阵']),color=field('文字颜色','color','#72ffbc'),bg=field('底色','color','#080b1b')
 const size=range('字号比例',10,90,48),speed=range('滚动速度',0,100,35)
 let x=0
 text.oninput=()=>x=0
 pause(key,loop((t,dt)=>{
  const [w,h,d]=fit(screen,out),s=h*size.value/100
  c.fillStyle=bg.value;c.fillRect(0,0,w,h);c.textBaseline='middle';c.font='bold '+s+'px system-ui'
  const len=c.measureText(text.value).width
  x+=dt*speed.value*d/200
  if(x>len+w*.1)x=-w*.9
  const pos=+speed.value?w*.1-x:w/2
  c.textAlign=+speed.value?'left':'center'
  c.fillStyle=c.shadowColor=style.value==='彩虹'?'hsl('+(t/15%360)+' 90% 65%)':color.value
  c.shadowBlur=style.value==='点阵'?0:Math.min(28,s/9)
  if(style.value==='呼吸')c.globalAlpha=.65+.35*Math.sin(t/500)
  c.fillText(text.value,pos,h/2,+speed.value?1e6:w*.95);c.globalAlpha=1;c.shadowBlur=0
  if(style.value==='点阵'){c.fillStyle=bg.value;for(let i=0;i<w;i+=6*d)c.fillRect(i,0,1.5*d,h);for(let i=0;i<h;i+=6*d)c.fillRect(0,i,w,1.5*d)}
 }))
 fullscreen()
}
export function fire({field,range,key,fullscreen,c,out,screen,args,notes,side}){
 const text=field('祝福语','text',(new URLSearchParams(location.hash.slice(1)).get('wish')||'愿你所愿，皆有回响').slice(0,50),{maxLength:50})
 const rate=range('每秒自动绽放',0,5,1),theme=field('色彩',['缤纷','金色','粉紫'])
 let dots=[],next=0
 function burst(x=Math.random()*.7+.15,y=Math.random()*.55+.12){
  const hue=theme.value==='金色'?42:theme.value==='粉紫'?290+Math.random()*50:Math.random()*360
  for(let i=0;i<108;i++){
   const a=Math.random()*6.283,v=.04+Math.random()*.22
   dots.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1+Math.random()*.9,hue:hue+Math.random()*14})
  }
  dots=dots.slice(-1500)
 }
 out.style.touchAction='manipulation'
 out.onpointerdown=e=>burst(e.offsetX/out.clientWidth,e.offsetY/out.clientHeight)
 key('放烟花',()=>burst(),undefined,true)
 pause(key,loop((t,dt)=>{
  const [w,h,d]=fit(screen,out),step=dt/1000
  if(t>=next&&+rate.value){burst();next=t+1000/rate.value}
  c.fillStyle='#060b21';c.fillRect(0,0,w,h)
  c.globalCompositeOperation='lighter'
  for(const p of dots){
   p.life-=step;p.vy+=step*.16;p.vx*=1-step*.58;p.x+=p.vx*step*h/w;p.y+=p.vy*step
   c.strokeStyle='hsla('+p.hue+',95%,70%,'+Math.max(0,Math.min(1,p.life))+')';c.lineWidth=d*1.65;c.beginPath();c.moveTo(p.x*w,p.y*h);c.lineTo(p.x*w-p.vx*h*.042,p.y*h-p.vy*h*.042);c.stroke()
  }
  dots=dots.filter(p=>p.life>0)
  c.globalCompositeOperation='source-over';c.textAlign='center';c.fillStyle='#fff5cb';c.font='bold '+Math.min(w/14,h/10)+'px system-ui';c.fillText(text.value,w/2,h*.86,w*.92)
 }))
 fullscreen()
 key('复制祝福链接',async()=>{
  const url=location.href.split('#')[0]+'#'+new URLSearchParams({wish:text.value})
  try{await navigator.clipboard.writeText(url);notes.textContent='已复制链接，收到链接的人可以看到祝福语。'}catch{notes.textContent=url}
 },side)
 notes.textContent='点按夜空绽放烟花。分享链接包含祝福语，请勿填写隐私信息。'
}
export function cloud({c,out,resize,field,key,png,notes}){
 const text=field('文字或文章','textarea','晚风 晚风 晚风 星星 星星 星空 夏天 夏天 晴天 猫咪 小院 相遇 喜欢 旅行 云朵 友谊 微笑 夏天 快乐 快乐 故事 大海 落日 勇气 成长 美好 朋友 期待 祝福 月光 浪漫 阳光 窗台',{maxLength:30000,rows:7})
 const shape=field('轮廓',['椭圆','爱心','方形']),tone=field('配色',['春野','海风','莓果'])
 function paint(){
  resize(1200,1000)
  const counts=new Map(),seg=typeof Intl.Segmenter==='function'?new Intl.Segmenter('zh',{granularity:'word'}):null
  const words=seg?Array.from(seg.segment(text.value),a=>a.isWordLike?a.segment:''):text.value.split(/[，。\s]+/)
  for(let w of words){w=w.toLowerCase();if(w&&w.length<25)counts.set(w,(counts.get(w)||0)+1)}
  const entries=[...counts].sort((a,b)=>b[1]-a[1]).slice(0,140)
  c.fillStyle='#fffdf4';c.fillRect(0,0,1200,1000);c.textAlign='center';c.textBaseline='middle'
  const boxes=[],colors=[['#165b43','#619337','#e5883c','#269d93'],['#213663','#1f8ba5','#4991ee','#5462ad'],['#72316e','#ce4677','#ef8e77','#895ba3']][tone.selectedIndex]
  function inside(x,y){
   x/=555;y/=-445
   return shape.selectedIndex===0?x*x+y*y<=1:shape.selectedIndex===2?Math.max(Math.abs(x),Math.abs(y))<1:(x*x+y*y-1)**3-x*x*y**3<=0&&Math.abs(y)<1.08
  }
  entries.forEach(([word,count],i)=>{
   const size=Math.min(510/word.length,Math.max(22,128*Math.sqrt(count/entries[0][1])/(1+i*.025)))
   c.font='bold '+size+'px system-ui'
   const a=c.measureText(word).width/2+6,b=size*.55+4
   for(let j=0;j<2800;j++){
    const r=11*Math.sqrt(j),x=r*Math.cos(j*2.4),y=r*Math.sin(j*2.4)
    if(!inside(x-a,y-b)||!inside(x+a,y+b)||!inside(x-a,y+b)||!inside(x+a,y-b))continue
    if(boxes.some(([u,v,A,B])=>Math.abs(x-u)<a+A&&Math.abs(y-v)<b+B))continue
    boxes.push([x,y,a,b]);c.fillStyle=colors[i%4];c.fillText(word,600+x,500+y);break
   }
  })
  notes.textContent='已排入 '+boxes.length+' 个词 · '+entries.slice(0,5).map(([w,n])=>w+' × '+n).join('　')
 }
 key('生成词云',paint);shape.onchange=tone.onchange=paint;paint();png()
}
export async function pano({files,screen,out,notes,fullscreen,key,node,field,guard}){
 await import('./vendor/pannellum.js')
 let r,a=0,b=0,f=1.65,auto=false
 const box=node(screen,'div','',{id:'pano',tabIndex:0,hidden:true})
 box.setAttribute('aria-label','全景照片，方向键转动视角')
 const draw=()=>r?.render(b,a,f,{})
 function move(x,y,z=0){a+=x;b=Math.min(1.57,Math.max(-1.57,b+y));f=Math.max(.5,Math.min(2.1,f+z));draw()}
 const points=new Map()
 box.onpointerdown=e=>{box.setPointerCapture(e.pointerId);points.set(e.pointerId,e);auto=false}
 box.onpointermove=e=>{
  const old=points.get(e.pointerId);if(!old)return
  const other=[...points.values()].find(o=>o!==old)
  const dist=p=>Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY)
  if(other)move(0,0,(dist(old)-dist(e))*.005)
  else move((old.clientX-e.clientX)*f/box.clientWidth,(e.clientY-old.clientY)*f/box.clientWidth)
  points.set(e.pointerId,e)
 }
 box.onpointerup=box.onlostpointercapture=box.onpointercancel=e=>points.delete(e.pointerId)
 window.addEventListener('blur',()=>points.clear())
 box.onkeydown=e=>{const dir={ArrowLeft:[-.1,0],ArrowRight:[.1,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];if(dir){e.preventDefault();move(...dir)}}
 box.onwheel=e=>{e.preventDefault();move(0,0,e.deltaY*.001)}
 new ResizeObserver(()=>{if(r){r.resize();draw()}}).observe(box)
 notes.textContent='请选择 2:1 等距柱状全景图，拖动环顾四周，双指缩放。需要 WebGL。'
 files(([im])=>{
  if(Math.abs(im.width/im.height-2)>.1)throw Error('请使用宽高比 2:1 的完整全景图')
  r?.destroy();r=null;out.remove();box.hidden=false
  try{
   r=window.libpannellum.renderer(box);a=b=0;f=1.65
   r.init(im,'equirectangular',false,Math.PI*2,Math.PI,0,()=>{r.resize();draw()},{})
  }catch{r?.destroy();r=null;throw Error('全景渲染失败，请开启 WebGL 或减小图片尺寸')}
 })
 const rotation=key('自动旋转',()=>{auto=!auto;rotation.update({active:auto})})
 if(window.DeviceOrientationEvent){
  let previous=null,enabled=false
  const orient=e=>{
   if(!enabled||e.alpha==null||e.beta==null||e.gamma==null)return
   const angle=(screenAngle())*Math.PI/180
   const pitch=e.beta*Math.cos(angle)+e.gamma*Math.sin(angle)
   if(previous){
    const dx=(previous.az-e.alpha+540)%360-180
    move(dx*Math.PI/180,(pitch-previous.pitch)*Math.PI/180)
   }
   previous={az:e.alpha,pitch}
  }
  function screenAngle(){return window.screen.orientation?.angle??window.orientation??0}
  const sensor=key('跟随手机',async()=>{
   if(!enabled&&DeviceOrientationEvent.requestPermission&&await DeviceOrientationEvent.requestPermission()!=='granted')throw Error('未获得方向权限')
   enabled=!enabled;previous=null;auto=false
   const label=enabled?'关闭跟随':'跟随手机';sensor.update({label,ariaLabel:label})
   if(enabled)window.addEventListener('deviceorientation',orient)
   else window.removeEventListener('deviceorientation',orient)
  })
  window.addEventListener('orientationchange',()=>{previous=null;points.clear()})
 }

 key('复位',()=>{a=b=0;auto=false;f=1.65;draw()})
 key('放大',()=>move(0,0,-.2));key('缩小',()=>move(0,0,.2));fullscreen()
 loop((t,dt)=>{if(auto&&r)move(dt*.00015,0)})
}
