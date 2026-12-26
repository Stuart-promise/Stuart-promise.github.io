import {GIFEncoder,quantize,applyPalette} from './vendor/gifenc.js'
export function bead({out,c,files,range,resize,notes,key,png,field}){
 let im
 const size=range('宽度（颗）',12,100,40,paint),count=range('最多颜色',2,32,12,paint)
 const style=field('样式',['编号图纸','像素画','字符画'])
 function paint(){
  if(!im)return
  const w=+size.value,h=Math.max(1,Math.round(w*im.height/im.width))
  if(h>150){resize(0,0);notes.textContent='图纸太长，请减小宽度或裁剪照片';return}
  resize(w,h);c.fillStyle='white';c.fillRect(0,0,w,h);c.drawImage(im,0,0,w,h)
  const rgba=c.getImageData(0,0,w,h).data,palette=quantize(rgba,+count.value),indices=applyPalette(rgba,palette)
  const used=palette.map(()=>0),n=28,grid=!style.selectedIndex
  const cols=Math.max(2,Math.ceil(w*n/250))
  resize(grid?Math.max(520,w*n):w*n,h*n+(grid?Math.ceil(palette.length/cols)*51+64:0))
  c.fillStyle='#fff';c.fillRect(0,0,out.width,out.height);c.textAlign='center';c.textBaseline='middle'
  indices.forEach((p,i)=>{
   const [r,g,b]=palette[p],x=i%w*n,y=Math.floor(i/w)*n,l=.3*r+.59*g+.11*b
   used[p]++;c.fillStyle='rgb('+palette[p].join(',')+')'
   if(style.selectedIndex===2){c.font='bold 28px monospace';c.fillText('@%#*+=-:. '[Math.floor(l/26)],x+14,y+14);return}
   c.fillRect(x,y,n,n)
   if(grid){c.strokeStyle='#80808080';c.strokeRect(x,y,n,n);c.font='15px system-ui';c.fillStyle=l>148?'black':'white';c.fillText(p+1,x+14,y+14)}
  })
  const hex=palette.map(col=>'#'+col.slice(0,3).map(v=>v.toString(16).padStart(2,'0')).join(''))
  if(grid){
   c.font='bold 20px system-ui';c.textAlign='left';c.fillStyle='#17382e';c.fillText(w+' × '+h+'   /   '+w*h+' 颗　·　自定义色卡',14,h*n+26)
   hex.forEach((col,i)=>{
    const x=i%cols*out.width/cols+12,y=h*n+54+Math.floor(i/cols)*51
    c.fillStyle=col;c.fillRect(x,y,30,30);c.strokeRect(x,y,30,30);c.fillStyle='#203c30';c.font='17px monospace';c.fillText((i+1)+' '+col+' × '+used[i],x+40,y+16,out.width/cols-54)
   })
  }
  notes.textContent=w+' × '+h+'，共 '+w*h+' 颗。编号仅对应本图色卡，透明背景按白色处理。'
 }
 files(([v])=>{im=v;paint()});style.onchange=paint;png()
}
export function gif({c,out,screen,files,range,field,key,resize,notes,download,node}){
 let images=[],url
 const caption=field('表情字幕','text','',{maxLength:36}),effect=field('动态效果',['摇摆','弹跳','原图轮播']),delay=range('帧间隔（毫秒）',50,1000,150)
 const preview=node(screen,'img',null,{alt:'GIF 预览',hidden:true})
 preview.style.display='none'
 function frame(i,n){
  const im=images[i%images.length],t=i/n*Math.PI*2
  c.fillStyle='#fff';c.fillRect(0,0,400,400);c.save();c.translate(200,200)
  const scale=(effect.selectedIndex===2?400:340)/Math.max(im.width,im.height)
  if(!effect.selectedIndex)c.rotate(Math.sin(t)*.19)
  if(effect.selectedIndex===1)c.translate(0,Math.cos(t)*30)
  c.scale(scale,scale);c.drawImage(im,-im.width/2,-im.height/2);c.restore()
  c.textAlign='center';c.font='bold 44px system-ui';c.lineWidth=7;c.strokeStyle='#131822';c.strokeText(caption.value,200,370,370);c.fillStyle='white';c.fillText(caption.value,200,370,370)
 }
 function reset(){
  if(url)URL.revokeObjectURL(url);url=null;preview.style.display='none';out.style.display='block'
  if(images.length){resize(400,400);frame(0,1);notes.textContent=images.length+' 张图片，按选择顺序播放。'}
 }
 files(arr=>{images=arr;reset()},20)
 caption.oninput=effect.onchange=delay.onchange=reset
 key('制作 GIF',()=>{
  if(!images.length)throw Error('请先选择图片')
  reset()
  const g=GIFEncoder(),n=effect.selectedIndex===2?images.length:Math.ceil(10/images.length)*images.length
  for(let i=0;i<n;i++){
   frame(i,n)
   const data=c.getImageData(0,0,400,400).data,palette=quantize(data,128)
   g.writeFrame(applyPalette(data,palette),400,400,{palette,delay:+delay.value,repeat:0})
  }
  g.finish();const blob=new Blob([g.bytes()],{type:'image/gif'})
  url=URL.createObjectURL(blob);preview.src=url;preview.hidden=false;preview.style.display='block';out.style.display='none'
  notes.textContent=n+' 帧 · '+Math.ceil(blob.size/1024)+' KB'
 },undefined,true)
 key('保存 GIF',async()=>{if(!url)throw Error('请先制作 GIF');download(await (await fetch(url)).blob(),'小院表情.gif')})
}
