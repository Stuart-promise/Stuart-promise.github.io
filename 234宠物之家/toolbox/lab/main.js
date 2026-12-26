import {createKey} from '../tools/keys.mjs'
const items={
 bead:['拼豆图纸','照片变像素画，生成编号网格和用量表。'],
 gif:['动态表情包','多图连播，加字幕、摇摆或弹跳，导出 GIF。'],
 led:['手持弹幕','全屏举牌，让霓虹文字滚动起来。'],
 fire:['烟花秀','点亮一片夜空，送出专属祝福链接。'],
 cloud:['文字云','从一段话里找出高频词，排成一幅画。'],
 pano:['全景照片','用手指环顾 360° 全景照片。'],
 sheet:['练字字帖','输入汉字，生成带拼音的 A4 描红纸。'],
 id:['证件照排版','手动取景，一寸或二寸，单张保存或整版打印。'],
 join:['长图拼接','按顺序竖拼照片或聊天截图，可裁去重复边缘。'],
 meter:['口袋测量仪','校准手机尺子，查看水平仪和罗盘。'],
 privacy:['照片隐私检查','查看拍摄设备和位置，另存清除原始元数据的图片。'],
 capsule:['时光胶囊','给未来的自己写信。登录后封存，到期后再读。']
}
const $=s=>document.querySelector(s),args=new URLSearchParams(location.search)
const id=args.get('tool'),keys=Object.keys(items),utility=keys.indexOf(id)>=6
function node(parent,tag,text,attrs={}){
 const el=document.createElement(tag);if(text!=null)el.textContent=text
 Object.assign(el,attrs);parent.append(el);return el
}
function art(canvas,i){
 const c=canvas.getContext('2d'),bg=['#f7d19b','#b9d7ce','#191f40','#102751','#e9dcff','#c1e0f2','#f1e8d5','#bad3eb','#ffdbb9','#ccded4','#e3d9c8','#1a3358'][i]
 c.fillStyle=bg;c.fillRect(0,0,600,264)
 function dot(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
 function txt(s,x,y,size,col){c.fillStyle=col;c.font='bold '+size+'px system-ui';c.textAlign='center';c.fillText(s,x,y)}
 if(!i){
 const cat=['11000000011','12100000121','12211111221','12222222221','12212221221','12222322221','01222222210','00111111100']
 cat.forEach((line,y)=>[...line].forEach((v,x)=>{if(+v){dot(175+x*25,44+y*25,12,['','#43322d','#fff5e7','#e47159'][v]);dot(175+x*25,44+y*25,4,bg)}}))
 }else if(i===2){
 c.shadowBlur=22;c.shadowColor='#63f9d2';txt('✦  加油呀！',300,166,86,'#8fffe8')
 }else if(i===3){
 for(const [x,y,col,r] of [[140,135,'#fdb798',104],[339,102,'#ffdd7e',92],[463,183,'#9ae4fb',74]]){
 for(let j=0;j<35;j++)for(let k=2;k<=8;k++)dot(x+Math.sin(j*2.4)*r*k/8,y+Math.cos(j*2.4)*r*k/8,3-k*.14,col)}
 }else if(i===4){
 ;['晚风','喜欢','夏天','星星','拥抱','晴天','云朵'].forEach((word,j)=>txt(word,[300,145,450,310,176,410,267][j],[162,114,136,64,192,215,230][j],[85,46,54,41,39,34,33][j],['#553978','#b46285','#367f78'][j%3]))
 }else if(i===5){
 dot(396,78,44,'#fff2bb')
 for(let k=0;k<3;k++){c.fillStyle=['#6498a2','#317a78','#18564f'][k];for(let x=0;x<600;x++)c.fillRect(x,118+k*52+Math.sin(x/66+k*3)*34,2,230)}
 txt('360°',300,171,84,'white')
 }else{
 dot(300,132,104,'#ffffff95');txt(['','😸','','','','','字','📷','🎞️','📐','🔍','💌'][i],300,174,116,'#204f42')
 }
}
if(!Object.hasOwn(items,id)){
 const more=args.has('more')
 if(more){$('h1').textContent='更多小工具';$('#desc').textContent='日常测量、照片处理、打印与未来信件。'}
 for(const name of keys.slice(more?6:0,more?12:6)){
  const a=node($('#grid'),'a',null,{href:'?tool='+name})
  art(node(a,'canvas',null,{width:600,height:264}),keys.indexOf(name))
  node(a,'b','↗');node(a,'h2',items[name][0]);node(a,'p',items[name][1])
 }
 if(!more)node($('footer'),'a','　更多小工具 →',{href:'?more'})
}else{
 const [title,desc]=items[id]
 $('h1').textContent=title;document.title=title+' · 234宠物之家';$('#desc').textContent=desc
 $('#tag').textContent=utility?'百宝箱　/　小工具':'百宝箱　/　趣味实验室'
 $('#back').href=utility?'?more':'./';$('#back').textContent=utility?'更多小工具':'趣味实验室'
 const main=document.createElement('main');main.dataset.id=id;$('#grid').replaceWith(main)
 const side=node(main,'aside'),panel=node(main,'div',null,{className:'panel'}),screen=node(panel,'div',null,{id:'screen'})
 const out=node(screen,'canvas',null,{width:960,height:540}),c=out.getContext('2d')
 const actions=node(panel,'div',null,{className:'row'}),notes=node(panel,'p','',{id:'notes'}),msg=node(panel,'p','',{id:'msg',role:'status'})
 function guard(fn){return async(...a)=>{msg.textContent='';try{await fn(...a)}catch(e){msg.textContent=e.message||'处理失败，请更换素材或浏览器。'}}}
 function key(label,fn,where=actions,primary=false){
  const k=createKey({label,width:Math.max(88,label.length*16+32),height:44,variant:primary?'primary':'subtle'},guard(fn))
  // Suppress synthesized mouse clicks after touch changes the layout.
  k.addEventListener('touchend',e=>{if(e.cancelable)e.preventDefault()},{passive:false})
  where.append(k);return k
 }
 function field(label,type,value,attrs={}){
  const l=node(side,'label',label),el=node(l,Array.isArray(type)?'select':type==='textarea'?'textarea':'input')
  if(Array.isArray(type))for(const t of type)el.add(new Option(t,t))
  else if(type!=='textarea')el.type=type
  Object.assign(el,attrs)
  if(value!=null)el.value=value
  return el
 }
 function range(label,min,max,v,fn){
  const el=field(label+' · '+v,'range',v,{min,max})
  el.oninput=()=>{el.parentNode.firstChild.data=label+' · '+el.value;fn?.()};return el
 }
 function resize(w,h){out.width=w;out.height=h}
 function empty(text){resize(960,480);c.fillStyle='#e1efe6';c.fillRect(0,0,960,480);c.fillStyle='#235b4a';c.font='bold 36px system-ui';c.textAlign='center';c.fillText(text,480,250,880)}
 function download(blob,name){
  if(!blob)throw Error('无法生成文件，请减小尺寸')
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 function png(){key('保存图片',()=>{if(!out.width||side.querySelector('input[type=file]')&&!out.dataset.ready)throw Error('请先生成图片');out.toBlob(b=>{if(b)download(b,title+'.png');else msg.textContent='生成失败，请缩小图片'})},actions,true)}
 function files(fn,max=1){
  const el=field(max===1?'选择照片':'选择图片（最多 '+max+' 张）','file',null,{accept:'image/png,image/jpeg,image/webp',multiple:max>1})
  el.parentElement.hidden=true
  const choose=key(max===1?'选择照片':'选择图片',()=>{el.value='';el.click()},side,true)
  const fileInfo=node(side,'small',max===1?'支持 JPG、PNG、WebP':'按选择顺序，最多 '+max+' 张，合计 60 MB')
  side.prepend(choose,fileInfo)
  el.onchange=guard(async()=>{
   const list=[...el.files];if(!list.length)return
   if(list.length>max||list.reduce((n,f)=>n+f.size,0)>60000000)throw Error('文件过多或合计超过 60 MB')
   el.disabled=true;choose.update({disabled:true});delete out.dataset.ready
   try{
    const result=[]
    for(const f of list){
     const url=URL.createObjectURL(f),im=new Image()
     try{im.src=url;await im.decode()
      const scale=Math.min(1,(max===1?4096:max===20?640:1440)/Math.max(im.width,im.height))
      const v=document.createElement('canvas');v.width=Math.max(1,Math.round(im.width*scale));v.height=Math.max(1,Math.round(im.height*scale))
      v.getContext('2d').drawImage(im,0,0,v.width,v.height);result.push(v)
     }finally{URL.revokeObjectURL(url)}
    }
    await fn(result,list);out.dataset.ready='yes';fileInfo.textContent=list.length===1?list[0].name:'已选择 '+list.length+' 张图片'
   }finally{el.disabled=false;choose.update({disabled:false})}
  })
  return el
 }
 function fullscreen(){
  const close=key('退出',exit,screen);close.hidden=true
  function exit(){screen.classList.remove('big');close.hidden=true;if(document.fullscreenElement===screen)document.exitFullscreen();window.dispatchEvent(new Event('resize'))}
  key('全屏',async()=>{screen.classList.add('big');close.hidden=false;await screen.requestFullscreen?.().catch(()=>{});window.dispatchEvent(new Event('resize'))})
  document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)exit()})
  window.addEventListener('keydown',e=>{if(e.key==='Escape')exit()})
 }
 empty('选择素材，开始创作')
 window.addEventListener('blur',()=>{for(const el of document.querySelectorAll('.tk-key.is-pressed')){el._kd=null;el.dispatchEvent(new Event('blur'))}})
 const mod=['led','fire','cloud','pano'].includes(id)?'play':utility?'use':'photo'
 await guard(async()=>{const m=await import('./'+mod+'.js');await m[id]({node,id,args,side,panel,screen,out,c,actions,notes,msg,key,field,range,resize,empty,download,png,files,fullscreen,guard})})()
}
