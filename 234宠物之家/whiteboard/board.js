import {$,key,layout,close,panel,add,row,toast} from './ui.js'
import {colors,shapes,valid,bounds,extent,draw,hit,grid} from './draw.js'
import {connect} from './room.js'
const paper=$('paper'),base=$('ink').getContext('2d',{alpha:false}),live=$('live').getContext('2d',{desynchronized:true})
const names={pen:'画笔',mark:'荧光笔',erase:'橡皮',line:'直线',arrow:'箭头',rect:'矩形',circle:'椭圆',text:'文字',move:'移动'}
let tool='pen',shape='arrow',color=colors[0],size=3,style=1,onlyPen=false,space=false
let W,H,D,ox,oy,z=1,items=new Map(),undo=[],redo=[],draft,remote,room,number='',ready=false,shared=false,paired=false
let viewDirty=true,frame=0,saving,changeId=0,loaded=false,hasDrawn=false,mode='private',owner='guest'
try{owner=JSON.parse(localStorage.getItem('pet234:session:v1'))?.user?.id||owner}catch{}
const db=new Promise((resolve,reject)=>{
 const r=indexedDB.open('pet234-paper',1)
 r.onupgradeneeded=()=>r.result.createObjectStore('pages')
 r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)
})
const store=()=>owner+'-'+mode
function status(t){
 $('status').textContent=paired?'双人讲题 · '+number:room?(ready?'等待加入 · '+number:'正在连接…'):t||(shared?'上次讲题 · 本机':'私人草稿 · 本机')
}
function persist(){
 if(!loaded||removed.length)return
 clearTimeout(saving)
 const id=changeId,k=store(),value={list:[...items.values()],cx:(W/2-ox)/z,cy:(H/2-oy)/z,z,style}
 db.then(d=>{
 const tx=d.transaction('pages','readwrite')
 tx.objectStore('pages').put(value,k)
 tx.oncomplete=()=>{if(id===changeId)status(shared?'讲题已存本机':'已存本机')}
 tx.onabort=()=>status('保存失败，请导出图片')
 }).catch(()=>status('仅本次可用，请导出图片'))
}
function save(){changeId++;clearTimeout(saving);saving=setTimeout(persist,500)}
async function load(page,empty=false){
 cancel();if(loaded)persist()
 loaded=false;changeId++;mode=page;shared=page==='meeting'
 undo=[];redo=[];items.clear();remote=null
 const k=store()
 let v,failed=false
 if(!empty)try{
 const d=await db
 v=await new Promise((yes,no)=>{const r=d.transaction('pages').objectStore('pages').get(k);r.onsuccess=()=>yes(r.result);r.onerror=no})
 }catch{failed=true}
 if(k!==store())return
 for(const s of v?.list||[])if(valid(s))items.set(s.id,s)
 z=v?.z||1;style=v?.style??1;ox=W/2-(v?.cx||0)*z;oy=H/2-(v?.cy||0)*z
 hasDrawn=!!items.size;loaded=true;status(failed?'仅本次可用，请导出图片':'');request()
}
window.addEventListener('pagehide',persist)
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancel();persist()}})
function request(full=true){
 if(full)viewDirty=true
 if(!frame)frame=requestAnimationFrame(render)
}
function transform(c){c.setTransform(D*z,0,0,D*z,D*ox,D*oy)}
function visible(s){
 const b=bounds(s)
 return b.r*z+ox>=0&&b.b*z+oy>=0&&b.l*z+ox<=W&&b.t*z+oy<=H
}
function render(){
 frame=0
 if(viewDirty){
 base.setTransform(D,0,0,D,0,0);grid(base,W,H,ox,oy,z,style);transform(base)
 for(const s of items.values())if(visible(s))draw(base,s)
 viewDirty=false
 $('zoom').paint(Math.round(z*100)+'%')
 }
 live.resetTransform();live.clearRect(0,0,live.canvas.width,live.canvas.height);transform(live)
 if(remote)draw(live,remote,true)
 if(draft)draw(live,draft,true)
 $('intro').hidden=hasDrawn||!!draft||!!remote||!!items.size
}
function resize(){
 const w=paper.clientWidth,h=paper.clientHeight
 ox=W?ox+(w-W)/2:w/2;oy=H?oy+(h-H)/2:h/2;W=w;H=h
 D=Math.min(devicePixelRatio||1,2.5,Math.sqrt(3500000/(W*H)))
 for(const c of [base,live]){c.canvas.width=Math.ceil(W*D);c.canvas.height=Math.ceil(H*D)}
 layout();request()
}
function zoom(n,x=W/2,y=H/2,a=x,b=y){
 n=Math.max(.08,Math.min(n,8));ox=x-(a-ox)*n/z;oy=y-(b-oy)*n/z;z=n;request();save()
}
function fit(){
 const {l,r,t,b}=extent(items.values())
 z=items.size?Math.min(2,Math.max(.08,Math.min((W-56)/(r-l),Math.max(90,H-235)/(b-t)))):1
 ox=W/2-(items.size?(l+r)/2*z:0);oy=H/2-(items.size?(t+b)/2*z:0);request();save()
}
function apply(a,b,send=true){
 // Append ink directly to the backing layer. Repaint history only for
 // destructive edits and viewport changes, never for a single pen move.
 const append=!viewDirty&&!b.length&&a.every(s=>!items.has(s.id))
 if(append){transform(base);for(const s of a)if(visible(s))draw(base,s)}
 for(const s of b)items.delete(s.id)
 for(const s of a)items.set(s.id,s)
 if(paired&&send)room.send({a,b:b.map(s=>s.id)})
 hasDrawn=true;save();request(!append)
}
function edit(a,b=[]){
 if(!a.length&&!b.length)return
 undo.push({a,b});if(undo.length>80)undo.shift()
 redo=[];apply(a,b)
}
function history(back){
 if(!loaded)return
 const from=back?undo:redo,to=back?redo:undo
 const op=from.pop()
 if(!op)return toast(back?'没有可撤销的操作':'没有可重做的操作')
 to.push(op);apply(back?op.b:op.a,back?op.a:op.b)
}
const fingers=new Map()
let gesture='',origin,removed=[],penId=null,lastSent=0
function cancel(){
 if(removed.length){for(const s of removed)items.set(s.id,s);removed=[];request()}
 if(paired&&draft)room.preview({cancel:true})
 draft=null;fingers.clear();gesture='';penId=null;request(false)
}
function world(x,y){return [Math.round((x-ox)/z*100)/100,Math.round((y-oy)/z*100)/100]}
function pair(){
 const [a,b]=fingers.values()
 return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.max(5,Math.hypot(a[0]-b[0],a[1]-b[1]))]
}
function erase(x,y){
 for(const s of items.values())if(hit(s,x,y,11/z)){removed.push(s);items.delete(s.id);request()}
}
function down(e){
 if(!loaded||e.button>1||penId!==null)return
 if(e.pointerType==='pen'){cancel();penId=e.pointerId}
 live.canvas.setPointerCapture(e.pointerId)
 fingers.set(e.pointerId,[e.clientX,e.clientY])
 if(fingers.size>1){
 if(fingers.size===2){
 if(draft&&paired)room.preview({cancel:true})
 draft=null;for(const s of removed)items.set(s.id,s);removed=[]
 gesture='pinch';origin=pair();request()
 }
 return
 }
 origin=[e.clientX,e.clientY]
 if(tool==='move'||space||e.button===1||(onlyPen&&e.pointerType==='touch')){gesture='pan';return}
 const p=world(...origin)
 gesture=tool
 if(tool==='erase'){erase(...p);return}
 draft={id:crypto.randomUUID(),type:tool,color:tool==='mark'&&color===colors[0]?colors[5]:color,w:(tool==='mark'?size*5:tool==='text'?22:size)/z,p,text:''}
 request(false)
}
function move(e){
 if(!fingers.has(e.pointerId))return
 const x=e.clientX,y=e.clientY
 fingers.set(e.pointerId,[x,y])
 if(gesture==='pinch'){
 if(fingers.size===2){
 const a=pair();zoom(z*a[2]/origin[2],a[0],a[1],origin[0],origin[1]);origin=a
 }
 return
 }
 if(gesture==='pan'){ox+=x-origin[0];oy+=y-origin[1];origin=[x,y];request();save();return}
 if(gesture==='erase'){
 const steps=Math.min(32,Math.max(1,Math.ceil(Math.hypot(x-origin[0],y-origin[1])/9)))
 for(let i=1;i<=steps;i++)erase(...world(origin[0]+(x-origin[0])*i/steps,origin[1]+(y-origin[1])*i/steps))
 origin=[x,y];return
 }
 if(!draft||gesture==='text')return
 let samples=e.getCoalescedEvents?.()
 if(!samples?.length)samples=[e]
 const p=draft.p
 for(const a of samples){
 const [u,v]=world(a.clientX,a.clientY)
 if(gesture==='pen'||gesture==='mark'){
 if(((p.at(-2)-u)**2+(p.at(-1)-v)**2)*z*z<.55)continue
 if(p.length>=3200){
 const prev=draft;draft={...prev,id:crypto.randomUUID(),p:prev.p.slice(-2)};edit([prev]);break
 }
 p.push(u,v)
 }else{p[2]=u;p[3]=v}
 }
 if(paired&&performance.now()-lastSent>90){
 lastSent=performance.now();room.preview({...draft,p:draft.p.slice(-240)})
 }
 request(false)
}
function up(e){
 if(!fingers.has(e.pointerId))return
 if(gesture!=='pinch')move(e)
 fingers.delete(e.pointerId)
 if(fingers.size){if(fingers.size===2)origin=pair();return}
 const s=draft;draft=null;penId=null
 if(gesture==='text'&&s)writeText(s)
 else if(s)edit([s])
 else if(gesture==='erase')edit([],removed)
 removed=[];gesture='';request(false)
}
live.canvas.onpointerdown=down;live.canvas.onpointermove=move;live.canvas.onpointerup=up
live.canvas.onpointercancel=cancel
live.canvas.onlostpointercapture=e=>{if(fingers.has(e.pointerId))cancel()}
live.canvas.oncontextmenu=e=>e.preventDefault()
live.canvas.onwheel=e=>{e.preventDefault();zoom(z*Math.exp(-e.deltaY*.0014),e.clientX,e.clientY)}
window.addEventListener('blur',()=>{space=false;cancel()})
window.addEventListener('keydown',e=>{
 if($('sheet').open)return
 if(e.code==='Space'){space=true;e.preventDefault()}
 if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){e.preventDefault();history(!e.shiftKey&&e.key!=='y')}
})
window.addEventListener('keyup',e=>{if(e.code==='Space')space=false})
function writeText(s){
 panel('添加文字');const input=add('textarea');input.placeholder='输入公式、注释或思路…';input.rows=4;input.maxLength=240
 key(row(),'insert','放入画布',()=>{s.text=input.value.trim();if(s.text)edit([s]);close()},{width:114,accent:true});input.focus()
}
function pick(k){
 tool=k
 for(const id of ['pen','mark','erase','move','text','shape']){
 const active=id===k||(id==='shape'&&shape===k)
 const n=$(id);n.paint(id==='shape'?names[shape]:names[id],active);n.setAttribute('aria-pressed',String(active))
 }
 paper.style.cursor=tool==='move'?'grab':'crosshair'
 if(k==='text')toast('轻点画布放置文字')
}
function chooseShape(){
 panel('几何与标注')
 const r=row()
 for(const k of ['line','arrow','rect','circle'])key(r,'choose-'+k,names[k],()=>{
 shape=k;$('shape').setIcon(k);pick(k);close()
 },{icon:k,accent:shape===k})
}
function palette(){
 panel('笔触与纸张');add('p','墨色')
 const r=row()
 colors.forEach((v,i)=>key(r,'color'+i,['墨蓝','松绿','蓝','朱红','紫','橙'][i],()=>{color=v;$('color').paint('笔触与纸张',false,v);if(['move','erase'].includes(tool))pick('pen');close()},{color:v,accent:v===color}))
 add('p','笔尖粗细');const w=row()
 for(const n of [1.5,3,5,8])key(w,'width'+n,n+' px',()=>{size=n;close()},{width:62,accent:n===size})
 add('p','纸张');const g=row()
 ;['空白','点阵','方格'].forEach((v,i)=>key(g,'grid'+i,v,()=>{style=i;request();save();close()},{width:80,accent:style===i}))
 key(row(),'stylus',onlyPen?'仅触控笔书写 · 开':'仅触控笔书写 · 关',()=>{onlyPen=!onlyPen;palette()},{width:190,accent:onlyPen})
 add('p','开启后，手指只移动画布。触控笔落下时忽略手掌触碰。')
}

function exportPNG(){
 if(!items.size)return toast('先在纸上写一点内容')
 const {l,t,r,b}=extent(items.values())
 const k=Math.min(3,4000/Math.max(r-l+48,b-t+48)),canvas=document.createElement('canvas')
 canvas.width=Math.ceil((r-l+48)*k);canvas.height=Math.ceil((b-t+48)*k)
 const c=canvas.getContext('2d')
 grid(c,canvas.width,canvas.height,(24-l)*k,(24-t)*k,k,style)
 c.setTransform(k,0,0,k,(24-l)*k,(24-t)*k)
 for(const s of items.values())draw(c,s)
 canvas.toBlob(blob=>{
 if(!blob)return toast('图片过大，导出失败')
 const a=document.createElement('a');a.download='随手白板-'+Date.now()+'.png';a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 })
}
function options(){
 panel('画布选项')
 const r=row()
 key(r,'png','导出整张 PNG',()=>{close();exportPNG()},{width:135,accent:true})
 key(r,'style','笔触与纸张',palette,{width:116})
 if(!room)key(row(),'switch',shared?'返回私人草稿':'查看上次讲题',()=>{close();load(shared?'private':'meeting')},{width:160})
 if(!room)key(row(),'wipe','清空当前纸张',()=>{
 panel('清空当前纸张？');add('p','可以立即撤销，刷新后无法撤销。')
 key(row(),'confirm','确定清空',()=>{edit([],[...items.values()]);close()},{width:112,accent:true})
 },{width:160})
 add('p','单指书写，双指捏合缩放。手掌工具可移动画布，定位键可找回全部内容。橡皮按整笔擦除。')
 add('p','草稿自动保存在当前浏览器。双人讲题只保留最近一次，重要内容请导出图片。')
}
function leave(message){
 room?.close();room=null;ready=false;paired=false;remote=null;request(false)
 $('together').paint('双人讲题',true)
 status();if(message)toast(message)
}
function join(host,code){
 if(!code)return
 if(room)return
 number=code.slice(1)
 try{
 room=connect(code,host,{
 ready:()=>{ready=true;status();if(host&&$('sheet').open&&$('leave'))rooms()},
 start(){
  paired=true;load('meeting',true);close();status()
  pick('pen');color=host?colors[0]:colors[2];$('color').paint('笔触与纸张',false,color)
  $('together').paint('讲题中',true);toast('已连接，双方可同时书写')
 },
 end(msg){leave(msg);if($('sheet').open)rooms(msg)},
 change(op){
  if(!Array.isArray(op?.a)||!Array.isArray(op.b)||op.a.length>2000||op.b.length>10000||!op.a.every(valid)||!op.b.every(x=>typeof x==='string'))throw Error()
  remote=null;apply(op.a,op.b.map(id=>items.get(id)).filter(Boolean),false)
 },
 preview:s=>{remote=valid(s)?s:null;request(false)}
 })
 status();rooms()
 }catch{leave('连接失败，请检查网络')}
}
function rooms(error=''){
 panel('双人讲题')
 if(error)add('p',error)
 if(room){
 if(!ready){
 add('p','正在连接房间服务…')
 key(row(),'leave','取消连接',()=>{leave('已取消');close()},{width:110})
 return
 }
 add('p',paired?'双人画布 · 已连接':'等待另一位同学，分享下面的房间码')
 add('div',number,'code')
 add('p','双方独立缩放。找不到对方的笔迹时，点击定位键。结束后可在更多选项中切换回私人草稿。')
 const r=row()
 if(!paired)key(r,'copy','复制邀请链接',async()=>{
 const link=new URL('./',location.href);link.hash='room='+number
 try{await navigator.clipboard.writeText(link.href);$('copy').paint('已复制')}catch{const t=add('input');t.value=link.href;t.select()}
 },{width:124})
 key(r,'leave',paired?'结束讲题':'取消等待',()=>{leave('已退出房间');close()},{width:106})
 return
 }
 add('p','创建房间，将六位码或链接发给同学。连上后从空白纸开始，不共享私人草稿。')
 add('p','新讲题会替换本机上一次讲题记录。房间码持有者可加入，请勿公开。')
 key(row(),'host','创建房间',()=>join(true,createRoomCode()),{width:130,accent:true})
 const input=add('input');input.placeholder='请输入 6 位房间码';input.inputMode='numeric';input.maxLength=6
 input.value=location.hash.match(/^#room=(\d{6})$/)?.[1]||''
 const submit=()=>{const code=normalizeRoomCode(input.value);if(code)join(false,code);else{input.setCustomValidity('请填写六位数字');input.reportValidity()}}
 input.oninput=()=>input.setCustomValidity('')
 input.onkeydown=e=>{if(e.key==='Enter')submit()}
 key(row(),'join','加入讲题',submit,{width:130})
}
key($('ops'),'together','双人讲题',()=>rooms(),{accent:true,width:86})
key($('ops'),'more','更多',options)
key($('history'),'undo','撤销',()=>history(true))
key($('history'),'redo','重做',()=>history(false))
key($('view'),'minus','缩小',()=>zoom(z/1.3))
key($('view'),'zoom','100%',()=>zoom(1),{width:51,font:12})
key($('view'),'plus','放大',()=>zoom(z*1.3))
key($('view'),'fit','定位全部',fit)
for(const id of ['pen','mark','erase','shape','text','move'])key($('tools'),id,names[id]||'图形',id==='shape'?chooseShape:()=>pick(id),{icon:id==='shape'?shape:id})
key($('tools'),'color','笔触与纸张',palette,{color})
key($('tools'),'export','导出',exportPNG)
window.addEventListener('storage',e=>{
 if(e.key==='pet234:session:v1'){
  let id='guest'
  try{id=JSON.parse(e.newValue)?.user?.id||id}catch{}
  if(owner!==id){persist();location.reload()}
 }
})
window.addEventListener('resize',resize)
resize();pick('pen');await load('private')
if(location.hash.startsWith('#room='))rooms()

