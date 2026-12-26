export async function sheet({field,key,resize,c,png,notes}){
 const {pinyin}=await import('./vendor/pinyin-pro.js')
 const input=field('练习内容（每页最多 10 字）','textarea','春眠不觉晓处处闻啼鸟',{rows:3,maxLength:40})
 const type=field('格线',['田字格','米字格']),font=field('字体',['楷体','宋体','黑体'])
 function draw(){
  const s=input.value.replace(/[^\u3400-\u9fff]/g,'').slice(0,10),py=pinyin(s,{type:'array'})
  notes.textContent='每行一字，前四格描红，其余留空。使用本机字体，多音字请核对。只排前 10 个汉字。'
  resize(1400,1980);c.fillStyle='white';c.fillRect(0,0,1400,1980)
  c.textAlign='center';c.fillStyle='#234438';c.font='bold 48px serif';c.fillText('汉 字 练 习',700,85)
  for(let y=0;y<10;y++){
   c.fillStyle='#314c43';c.font='32px sans-serif';c.fillText(py[y]||'',115,151+180*y)
   for(let x=0;x<10;x++){
    c.save();c.translate(50+130*x,162+180*y);c.strokeStyle='#cf796d';c.lineWidth=2;c.strokeRect(0,0,130,130)
    c.setLineDash([7,6]);c.lineWidth=1;c.beginPath()
    for(const [u,v] of [[0,65],[65,0],...(type.selectedIndex?[[0,0],[0,130]]:[])]){c.moveTo(u,v);c.lineTo(130-u,130-v)}
    c.stroke()
    if(x<4){c.fillStyle=x?'#edbbb4':'#282421';c.font='100px '+['KaiTi,STKaiti,serif','SimSun,serif','sans-serif'][font.selectedIndex];c.textBaseline='middle';c.fillText(s[y]||'',65,66,126)}
    c.restore()
   }
  }
 }
 input.oninput=type.onchange=font.onchange=draw;draw();png();key('打印 / PDF',()=>window.print())
}
export function id({files,c,resize,range,field,key,png,notes}){
 let im
 const size=field('规格',['一寸 25 × 35 mm','二寸 35 × 49 mm']),layout=field('排版',['单张','A4 整版'])
 const zoom=range('放大比例 %',100,300,100,draw),x=range('水平位置',0,100,50,draw),y=range('垂直位置',0,100,50,draw)
 function draw(){
  if(!im)return
  const width=size.selectedIndex?35:25,height=size.selectedIndex?49:35
  const page=layout.selectedIndex,unit=page?8:300/25.4
  const w=Math.round(width*unit),h=Math.round(height*unit)
  const scale=Math.max(w/im.width,h/im.height)*zoom.value/100
  const sw=w/scale,sh=h/scale
  resize(page?194*unit:w,page?281*unit:h)
  c.fillStyle='white';c.fillRect(0,0,c.canvas.width,c.canvas.height)
  for(let j=0;j+h<=c.canvas.height;j+=h+18)for(let i=0;i+w<=c.canvas.width;i+=w+18){
   c.drawImage(im,(im.width-sw)*x.value/100,(im.height-sh)*y.value/100,sw,sh,i,j,w,h)
   if(page){c.strokeStyle='#bbb';c.strokeRect(i,j,w,h)}
  }
  notes.textContent='单张 '+Math.round(width*300/25.4)+' × '+Math.round(height*300/25.4)+' 像素。整版请按 A4、100% 比例打印并核对尺寸。保留照片原背景。'
 }
 files(([v])=>{im=v;draw()});size.onchange=layout.onchange=draw;png()
 key('打印整版',()=>{if(!im)throw Error('请先选择照片');layout.selectedIndex=1;draw();window.print()})
}
export function join({files,field,key,png,side,c,out,resize,notes,range}){
 let images=[]
 const select=field('调整顺序或去掉顶部重复部分',[]),cut=range('当前图片顶部裁剪 %',0,90,0,()=>{if(images.length){images[select.selectedIndex].cut=+cut.value;draw()}})
 function choose(){cut.value=images[select.selectedIndex].cut;cut.oninput()}
 function refresh(i){
  select.replaceChildren(...images.map(v=>new Option(v.name)));select.selectedIndex=i;choose()
 }
 function draw(){
  const ratio=images.reduce((a,v)=>a+v.im.height*(1-v.cut/100)/v.im.width,0)
  const w=Math.floor(Math.min(1440,...images.map(v=>v.im.width),15000/ratio,Math.sqrt(12000000/ratio)))
  if(!w)throw Error('拼图过长，请减少图片')
  resize(w,Math.ceil(w*ratio));let y=0
  for(const {im,cut} of images){
   const top=im.height*cut/100,h=(im.height-top)*w/im.width
   c.drawImage(im,0,top,im.width,im.height-top,0,Math.round(y),w,Math.ceil(y+h)-Math.round(y));y+=h
  }
  notes.textContent=images.length+' 张 · '+w+' × '+out.height+' 像素'
 }
 files((arr,list)=>{images=arr.map((im,i)=>({im,name:list[i].name,cut:0}));refresh(0)},12)
 select.onchange=choose
 for(const [title,d] of [['上移',-1],['下移',1]])key(title,()=>{
  const i=select.selectedIndex,j=i+d;if(i<0||!images[j])return
  ;[images[i],images[j]]=[images[j],images[i]];refresh(j)
 },side)
 png()
}
export async function privacy({files,notes,c,resize,png}){
 const exifr=await import('./vendor/exifr.js')
 files(async([im],[file])=>{
  resize(im.width,im.height);c.drawImage(im,0,0)
  notes.textContent='正在检查…'
  const d=await exifr.parse(file).catch(()=>null)
  notes.textContent=(d?['设备 '+([d.Make,d.Model].filter(Boolean).join(' ')||'未知'),'时间 '+(d.DateTimeOriginal||'未知'),'位置 '+(Number.isFinite(d.latitude)?d.latitude.toFixed(5)+', '+d.longitude.toFixed(5):'未读到')].join('\n'):'未读到拍摄信息。')+'\n保存为重新绘制的 PNG，不带原始 EXIF。最长边 4096 像素。画面内的敏感内容仍需自行遮挡。'
 })
 png()
}
export function meter({field,range,key,notes,out,c,resize,guard}){
 const mode=field('测量工具',['屏幕尺','水平仪','指南针'])
 let enabled=false,alpha=null,beta=null,gamma=null
 const scale=range('标准卡宽度对应的屏幕像素',180,600,324,draw)
 function draw(){
  const w=out.clientWidth||300,h=360
  resize(w*2,h*2);c.scale(2,2);c.fillStyle='#103936';c.fillRect(0,0,w,h)
  c.fillStyle='#ffdc95';c.textAlign='center';c.font='16px system-ui'
  scale.parentElement.hidden=!!mode.selectedIndex
  if(!mode.selectedIndex){
   const mm=scale.value/85.6
   c.fillRect(12,16,+scale.value,4)
   for(let i=0;i*mm<w;i++){c.fillRect(12+i*mm,55,1,i%10?i%5?13:23:36);if(!(i%10))c.fillText(i/10,12+i*mm,112)}
   c.fillText('厘米  /  cm',w/2,192)
   notes.textContent='用标准银行卡长边（85.60 mm）对齐顶部金线校准。若放不下请横屏。切换方向或缩放后需重新校准。'
  }else{
   const compass=mode.selectedIndex===2
   notes.textContent='请平放手机再启用传感器。仅作参考，浏览器或设备可能不支持绝对方向。'
   c.strokeStyle='#98dfc4';c.lineWidth=2
   const r=Math.min(w*.4,118)
   for(const radius of [r,r*.5,10]){c.beginPath();c.arc(w/2,165,radius,0,7);c.stroke()}
   if(compass&&alpha!=null){
    c.save();c.translate(w/2,165);c.rotate(-alpha*Math.PI/180)
    for(const str of '北西南东'){c.fillText(str,0,-r+22);c.rotate(Math.PI/2)}
    c.restore();c.fillText(Math.round(alpha)%360+'°',w/2,330)
   }else if(!compass&&beta!=null){
    c.beginPath();c.arc(w/2+Math.max(-1,Math.min(1,gamma/20))*r,165+Math.max(-1,Math.min(1,beta/20))*r,9,0,7);c.fill()
    c.fillText('左右 '+gamma.toFixed(1)+'°　前后 '+beta.toFixed(1)+'°',w/2,330)
   }else c.fillText(enabled?'未收到有效数据':'等待启用',w/2,330)
  }
 }
 function update(e){
  if(e.beta!=null&&e.gamma!=null){
   const a=(screen.orientation?.angle??window.orientation??0)*Math.PI/180
   beta=e.beta*Math.cos(a)-e.gamma*Math.sin(a);gamma=e.gamma*Math.cos(a)+e.beta*Math.sin(a)
   const head=e.webkitCompassHeading??(e.absolute&&e.alpha!=null?360-e.alpha:null)
   if(head!=null)alpha=(head+a*180/Math.PI+360)%360
   if(mode.selectedIndex)draw()
  }
 }
 key('启用传感器',async()=>{
  if(!window.DeviceOrientationEvent)throw Error('设备不支持方向传感器')
  if(DeviceOrientationEvent.requestPermission&&await DeviceOrientationEvent.requestPermission()!=='granted')throw Error('未授予权限')
  enabled=true;window.addEventListener('deviceorientation',update);window.addEventListener('deviceorientationabsolute',update);draw()
 })
 mode.onchange=draw;window.addEventListener('resize',draw);draw()
}
export async function capsule(ctx){return (await import('./letter.js')).start(ctx)}
