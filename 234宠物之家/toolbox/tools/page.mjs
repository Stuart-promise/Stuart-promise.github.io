const $=id=>document.getElementById(id),modes=['compress','convert','resize','draw','name'],labels=['图片压缩','图片格式转换','批量调整图片尺寸','随机抽签','随机点名'];
let mode,busy=false,files=[],results=[],urls=[];
const pools=[null,null,null,{text:'',past:[]},{text:'',past:[]}];
const buttons=labels.map((label,i)=>{
 const b=document.createElement('button');b.textContent=label;b.onclick=()=>{if(!busy&&i!==mode){history.pushState(null,"","#"+modes[i]);show()}};$('tabs').append(b);return b;
});
function show(){
 if(busy)return;
 mode=Math.max(0,modes.indexOf(location.hash.slice(1)));
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===mode));
 $('images').hidden=mode>2;$('lottery').hidden=mode<3;
 if(mode>2){
  $('listTitle').textContent=mode===3?'签文列表':'姓名列表';$('items').value=pools[mode].text;
  $('items').placeholder=mode===3?'每行一项，例如\n去公园\n看电影\n读一本书':'每行一个名字，同名请加编号';
  $('pick').textContent=mode===3?'抽签':'点名';refresh();return;
 }
 $('tool').textContent=labels[mode];$('sizes').hidden=mode!==2;$('limitRow').hidden=mode!==0;
 $('formatRow').hidden=mode===0;$('qualityRow').hidden=mode!==0&&$('format').value==='png';
 $('tip').textContent=mode===0?'输出 JPG，透明处填白。填写目标大小时可能缩小尺寸。':'JPG 将透明处填白。PNG 和 WebP 可以保留透明度。';
 preview();
}
window.addEventListener('hashchange',show);$('format').onchange=show;
$('quality').oninput=()=>$('qualityValue').value=$('quality').value+'%';
function size(n){return n>1048576?(n/1048576).toFixed(2)+' MB':(n/1024).toFixed(1)+' KB'}
function url(file){const u=URL.createObjectURL(file);urls.push(u);return u}
function preview(){
 urls.forEach(u=>URL.revokeObjectURL(u));urls=[];results=[];$('zip').disabled=true;
 $('list').replaceChildren();$('message').textContent='';
 for(const file of files){
  const row=document.createElement('div');row.className='file';
  row.innerHTML='<img alt=""><div><b></b><small></small><small></small></div>';
  const img=row.querySelector('img');img.loading='lazy';img.src=url(file);
  const desc=row.querySelector('small');desc.textContent=size(file.size);
  img.onload=()=>{desc.textContent=img.naturalWidth+' × '+img.naturalHeight+' · '+size(file.size)};
  row.querySelector('b').textContent=file.name;$('list').append(row);
 }
}
function choose(input){
 if(busy)return;
 const next=[...input];if(!next.length)return;
 if(next.length>40||next.reduce((s,f)=>s+f.size,0)>150*1048576)return $('message').textContent='每批最多 40 张，共 150 MB，请分批处理。';
 files=next.filter(f=>/^image\/(png|webp|jpeg)$/.test(f.type));
 preview();if(next.length!==files.length)$('message').textContent='已跳过非 JPG、PNG、WebP 文件。';
}
$('files').onchange=e=>{choose(e.target.files);e.target.value=''};
$('drop').ondragover=e=>e.preventDefault();$('drop').ondrop=e=>{e.preventDefault();choose(e.dataTransfer.files)};
function dimensions(img){
 let w=img.naturalWidth,h=img.naturalHeight;
 if(mode===2){
  const x=+$('width').value,y=+$('height').value;
  if(!x&&!y||!$('lock').checked&&(!x||!y)||!$('width').checkValidity()||!$('height').checkValidity())throw Error('请填写有效尺寸（1–8192 像素）。');
  if($('lock').checked){const scale=Math.min(x?x/w:Infinity,y?y/h:Infinity);w=Math.max(1,Math.round(w*scale));h=Math.max(1,Math.round(h*scale))}
  else {w=x;h=y}
 }
 if(w*h>16000000||Math.max(w,h)>8192)throw Error('尺寸过大，请先缩小到 1600 万像素以内。');
 return [w,h];
}
async function processFile(img){
 await img.decode();
 const c=document.createElement('canvas'),ctx=c.getContext('2d'),type='image/'+(mode?$('format').value:'jpeg');
 let [w,h]=dimensions(img);
 const max=mode?0:Number($('limit').value)*1024;
 const encode=q=>new Promise((ok,fail)=>c.toBlob(b=>b?.type===type?ok(b):fail(Error('浏览器不支持该格式，请更换格式。')),type,q));
 try{
  for(let attempt=0;attempt<12;attempt++){
   c.width=w;c.height=h;
   if(type==='image/jpeg'){ctx.fillStyle='white';ctx.fillRect(0,0,w,h)}
   ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,w,h);
   let hi=Number($('quality').value)/100,lo=.05,b=await encode(hi);
   if(!max||b.size<=max)return {b,w,h};
   b=await encode(lo);
   if(b.size<=max){
    for(let i=0;i<6;i++){let mid=(lo+hi)/2,t=await encode(mid);if(t.size<=max){b=t;lo=mid}else hi=mid}
    return {b,w,h};
   }
   const ratio=Math.min(.8,Math.sqrt(max/b.size)*.94);
   w=Math.max(1,Math.floor(w*ratio));h=Math.max(1,Math.floor(h*ratio));
  }
  throw Error('目标过小，请提高 KB 上限。');
 }finally{c.width=c.height=1}
}
function freeze(value){
 busy=value;document.querySelectorAll('#images input,#images select,#images button,#tabs button').forEach(el=>el.disabled=value);
 $('zip').disabled=value||!results.length;
 if(!busy&&mode!==Math.max(0,modes.indexOf(location.hash.slice(1))))show();
}
$('process').onclick=async()=>{
 if(!files.length)return $('message').textContent='请先选择图片。';
 if(!mode&&!$('limit').checkValidity())return $('message').textContent='请填写 1 至 50000 的整数。';
 preview();freeze(true);
 try{
  for(const [i,file] of files.entries()){
   const row=$('list').children[i],out=row.querySelector('small:last-child');
   $('message').textContent='正在处理 '+(i+1)+' / '+files.length;
   try{
    const img=row.querySelector('img');img.loading='eager';
    const {b,w,h}=await processFile(img);
    const a=document.createElement('a');a.className='btn';a.textContent='下载';
    a.download=(i+1)+'-'+file.name.replace(/\.[^.]*$/,'').replace(/[\\/:*?"<>|]/g,'_')+'.'+b.type.split('/')[1].replace('jpeg','jpg');
    a.href=url(b);results.push([a.download,b]);row.append(a);
    out.textContent='→ '+w+' × '+h+' · '+size(b.size)+(mode===0&&b.size>=file.size?'（原图更小）':'');
   }catch(e){out.textContent=e.name==='EncodingError'?'无法读取这张图片':e.message}
  }
  $('message').textContent='已完成 '+results.length+' / '+files.length+' 张。';
 }finally{freeze(false)}
};
$('zip').onclick=async()=>{
 freeze(true);
 try{
  const entries={};for(const [name,b] of results)entries[name]=new Uint8Array(await b.arrayBuffer());
  const a=document.createElement('a');a.href=url(new Blob([fflate.zipSync(entries,{level:0})],{type:'application/zip'}));a.download='图片合集.zip';a.click();
 }catch{$('message').textContent='打包失败，请分别下载或减少图片数量。'}finally{freeze(false)}
};
function options(){
 const data=pools[mode],used=new Set($('unique').checked?data.past.flat():[]);
 return [...new Set(data.text.split(/[\n,，、；;]/).map(v=>v.trim()).filter(Boolean))].filter(v=>!used.has(v));
}
function refresh(){
 const data=pools[mode];$('winner').textContent=data.past.at(-1)?.join(' · ')||'等待抽取';
 $('remain').textContent='可抽 '+options().length+' 项，相同文本按一项计算。编辑名单会重置轮次。';
 $('history').replaceChildren();data.past.forEach(group=>{const li=document.createElement('li');li.textContent=group.join('、');$('history').append(li)});
}
$('items').oninput=()=>{pools[mode]={text:$('items').value,past:[]};refresh()};
$('unique').onchange=refresh;$('reset').onclick=()=>{pools[mode].past=[];refresh()};
$('pick').onclick=()=>{
 const items=options(),n=Number($('amount').value),group=[];
 if(!items.length||!Number.isInteger(n)||n<1||n>items.length)return $('winner').textContent=items.length?'请输入 1 至 '+items.length+' 的整数':pools[mode].past.length?'已抽完，请重置轮次':'请先填写列表';
 for(let i=0;i<n;i++){
  const k=items.length,cap=4294967296-4294967296%k;let r;
  do{r=crypto.getRandomValues(new Uint32Array(1))[0]}while(r>=cap);
  group.push(items.splice(r%k,1)[0]);
 }
 pools[mode].past.push(group);refresh();
};
show();
