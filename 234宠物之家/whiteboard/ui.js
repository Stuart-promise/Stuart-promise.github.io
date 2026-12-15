export const $=id=>document.getElementById(id)
const icons={
 pen:'M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4M5 15l4 4',
 mark:'M4 16l10-13 6 5-11 12zM8 12l6 5M3 21h7',
 erase:'M3 14l11-11 7 7-10 10H9zM7 10l7 7M10 20h11',
 line:'M4 20L20 4',arrow:'M4 20L20 4M10 4h10v10',
 rect:'M3 5h18v14H3z',circle:'M21 12a9 8 0 1 1-18 0 9 8 0 1 1 18 0',
 text:'M5 7V4h14v3M12 4v16M8 20h8',
 move:'M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4M18 8l4 4-4 4',
 undo:'M9 4L3 10l6 6M3 10h11q7 0 7 9',redo:'M15 4l6 6-6 6M21 10H10q-7 0-7 9',
 fit:'M3 9V4h6M15 4h6v5M3 15v5h6M15 20h6v-5M8 8h8v8H8z',
 more:'M4 12h.4m7.4 0h.4m7.4 0h.4',close:'M6 6l12 12M6 18L18 6',
 clear:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',
 minus:'M5 12h14',plus:'M5 12h14M12 5v14'
}
const labels=new Map()
export function key(parent,id,name,action,{width=42,icon=id,accent=false,color='',font=14}={}){
 const el=document.createElement('canvas')
 el.className='key';el.tabIndex=0;el.setAttribute('role','button');el.id=id
 const ctx=el.getContext('2d')
 function paint(label=name,on=accent,shade=color,w=width){
  labels.set(el,[label,on,shade,w])
  const d=Math.min(3,devicePixelRatio||1),h=42
  el.style.width=w+'px';el.style.height=h+'px';el.width=Math.ceil(w*d);el.height=Math.ceil(h*d)
  ctx.scale(d,d);el.title=label;el.setAttribute('aria-label',label)
  ctx.fillStyle=on?'#116d5d':parent.closest('dialog')?'#eef4f1':'white'
  ctx.fillRect(0,0,w,h)
  ctx.translate(w/2,h/2);ctx.fillStyle=ctx.strokeStyle=on?'white':'#244a43'
  ctx.lineCap=ctx.lineJoin='round';ctx.lineWidth=icon==='more'?4:1.85
  if(shade){
   ctx.fillStyle=shade;ctx.beginPath();ctx.arc(0,0,10,0,Math.PI*2);ctx.fill()
   if(!on){ctx.strokeStyle='#b8ccc4';ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,14,0,Math.PI*2);ctx.stroke()}
  }else if(icons[icon]){
   ctx.translate(-12,-12);ctx.stroke(new Path2D(icons[icon]))
  }else{
   ctx.font='600 '+font+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,0,0,w-6)
  }
 }
 el.setIcon=k=>{icon=k};el.paint=paint;paint();let held,skip=0
 el.onpointerdown=e=>{
  if(e.button!==0)return
  held=[e.pointerId,e.clientX,e.clientY];el.setPointerCapture(e.pointerId)
 }
 el.onpointercancel=()=>{held=null}
 el.onpointerup=e=>{
  if(!held||held[0]!==e.pointerId)return
  skip=performance.now()+700
  const ok=Math.hypot(e.clientX-held[1],e.clientY-held[2])<16
  held=null
  if(ok)action()
 }
 el.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false})
 el.onclick=e=>{if(!e.detail||performance.now()>skip)action()}
 el.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();e.stopPropagation();if(!e.repeat)el.click()}}
 el.oncontextmenu=e=>e.preventDefault();parent.append(el);return el
}
export function layout(){
 for(const [el,args] of labels){
  if(!el.isConnected){labels.delete(el);continue}
  if(el.parentElement===$('tools'))args[3]=Math.min(46,Math.floor((document.querySelector('footer').clientWidth-18)/8))
  el.paint(...args)
 }
}
const sheet=$('sheet')
export const close=()=>sheet.close()
export function panel(title){
 sheet.querySelector('h2').textContent=title
 $('contents').replaceChildren();layout()
 if(!sheet.open)sheet.showModal()
 sheet.scrollTop=0
}
export function add(tag,text='',cls='',target=$('contents')){
 const el=document.createElement(tag);el.textContent=text;el.className=cls;target.append(el);return el
}
export const row=()=>add('div','','row')
key($('exit'),'close','关闭',close)
let timer
export function toast(s){
 clearTimeout(timer);$('toast').textContent=s;$('toast').hidden=false
 timer=setTimeout(()=>$('toast').hidden=true,2400)
}


