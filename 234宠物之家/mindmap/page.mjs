const $=id=>document.getElementById(id), box=$('outline'),svg=$('map'),key='pet234.map.draft.v1';
const example='# 水的三态\n## 固态 · 冰\n- 熔化 → 水\n  - 吸收热量\n## 液态 · 水\n- 凝固 → 冰\n- 汽化 → 水蒸气\n  - 蒸发\n  - 沸腾\n## 气态 · 水蒸气\n- 液化 → 水\n- 凝华 → 冰';
try{box.value=localStorage.getItem(key)??example}catch{box.value=example}
const mm=markmap.Markmap.create(svg,{duration:120,maxWidth:250,spacingVertical:12,spacingHorizontal:56,maxInitialScale:1.35});
function tree(value){
 const node=label=>{const el=document.createElement('span');el.textContent=label;return {content:el.innerHTML,children:[]}};
 const root=node('知识大纲'),stack=[[-1,root]];
 let heading=-1,count=0;
 for(const line of value.replace(/\t/g,'  ').split('\n')){
  if(!line.trim())continue;
  const t=line.trim(),h=t.match(/^(#{1,6})\s+(.+)/),item=t.match(/^(?:[-*+]|\d+[.、])\s+(.+)/);
  const indent=Math.floor((line.length-line.trimStart().length)/2);
  if(h)heading=h[1].length-1;
  // Also infer structure from numbered outlines and common Chinese chapter labels.
  const numbered=t.match(/^(\d+(?:\.\d+)+)[.、]?\s+/);
  const chapter=/^(?:第[零一二三四五六七八九十百0-9]+章|[一二三四五六七八九十]+、)/.test(t);
  const section=/^(?:第[零一二三四五六七八九十百0-9]+节|[（(][一二三四五六七八九十]+[）)])/.test(t);
  if(chapter)heading=0;
  if(section)heading=1;
  const depth=h||chapter||section?heading:Math.min(18,Math.max(0,heading+1)+indent+(numbered?numbered[1].split('.').length-1:0));
  while(stack.at(-1)[0]>=depth)stack.pop();
  const n=node(h?.[2]||item?.[1]||t);
  stack.at(-1)[1].children.push(n);stack.push([depth,n]);count++;
 }
 if(root.children.length>1&&!root.children[0].children.length){
  const first=root.children.shift();first.children=root.children;return first;
 }
 return root.children.length===1?root.children[0]:root;
}
let timer;
async function update(){
 clearTimeout(timer);
 let saved=true;try{localStorage.setItem(key,box.value)}catch{saved=false}
 const n=box.value.split('\n').filter(x=>x.trim()).length;
 const valid=n>0&&n<=350;
 $('vector').disabled=$('picture').disabled=!valid;
 svg.style.visibility=valid?'visible':'hidden';
 $('info').textContent=n>350?'请分成多份，每份最多 350 行。':!n?'输入第一行，开始绘图。':n+' 行 · '+(saved?'已在本机保存':'本机存储不可用，请保存大纲');
 if(valid){await mm.setData(tree(box.value));await mm.fit()}
}
box.oninput=()=>{clearTimeout(timer);timer=setTimeout(update,240)};
window.addEventListener('pagehide',()=>{try{localStorage.setItem(key,box.value)}catch{}});
$('fit').onclick=()=>mm.fit();$('more').onclick=()=>mm.rescale(1.25);$('less').onclick=()=>mm.rescale(.8);
$('branch').onclick=()=>{
 const p=box.selectionEnd,line=box.value.slice(0,p).split('\n').at(-1);
 const end=box.value.indexOf('\n',p);
 const pad=/^#/.test(line)?'':line.match(/^\s*/)[0]+'  ';
 box.setRangeText('\n'+pad+'- ',end<0?box.value.length:end,end<0?box.value.length:end,'end');box.focus();update();
};
function replace(value){
 if(box.value&&box.value!==example&&!confirm('替换当前大纲？请先保存需要保留的内容。'))return;
 box.value=value;update();
}
$('example').onclick=()=>replace(example);$('clear').onclick=()=>replace('');
$('import').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;e.target.value='';
 if(file.size>120000)return $('info').textContent='文本过长，请分段导入。';
 const value=await file.text();
 if(value.length>30000||value.includes('\0'))return $('info').textContent='请使用 3 万字符以内的纯文本。';
 replace(value);
};
function save(blob,ext){
 const link=document.createElement('a');link.download='思维导图.'+ext;link.href=URL.createObjectURL(blob);link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
$('save').onclick=()=>save(new Blob([box.value],{type:'text/plain;charset=utf-8'}),'md');
async function exportMap(png){
 try{
  await update();if($('picture').disabled)return;
  await new Promise(r=>setTimeout(r,220));
  const g=svg.querySelector('g'),b=g.getBBox(),w=Math.ceil(b.width+60),h=Math.ceil(b.height+60);
  const out=svg.cloneNode(true);out.querySelector('g').removeAttribute('transform');
  out.setAttribute('viewBox',[b.x-30,b.y-30,w,h].join(' '));out.setAttribute('width',w);out.setAttribute('height',h);
  out.removeAttribute('style');
  // Use native SVG text so PNG export never draws HTML into a canvas.
  const ctx=document.createElement('canvas').getContext('2d');ctx.font='16px sans-serif';
  for(const fo of out.querySelectorAll('foreignObject')){
   const text=document.createElementNS(svg.namespaceURI,'text');text.setAttribute('fill','#183f37');text.setAttribute('font-family','sans-serif');text.setAttribute('font-size','16');
   text.setAttribute('transform',fo.getAttribute('transform')||'translate(0,0)');
   const lines=[''],max=Number(fo.getAttribute('width'))+3;
   for(const c of fo.textContent){if(lines.at(-1)&&ctx.measureText(lines.at(-1)+c).width>max)lines.push('');lines[lines.length-1]+=c}
   const lh=Number(fo.getAttribute('height'))/lines.length;
   lines.forEach((line,i)=>{const span=document.createElementNS(svg.namespaceURI,'tspan');span.setAttribute('x',fo.getAttribute('x')||0);span.setAttribute('y',lh*(i+.5)+5);span.textContent=line;text.append(span)});
   fo.replaceWith(text);
  }
  const blob=new Blob([new XMLSerializer().serializeToString(out)],{type:'image/svg+xml;charset=utf-8'});
  if(!png)return save(blob,'svg');
  const img=new Image();img.src=URL.createObjectURL(blob);await img.decode();URL.revokeObjectURL(img.src);
  const scale=Math.min(2,7500/Math.max(w,h),Math.sqrt(12000000/(w*h)));
  ctx.canvas.width=w*scale;ctx.canvas.height=h*scale;ctx.fillStyle='#fff';ctx.fillRect(0,0,w*scale,h*scale);ctx.drawImage(img,0,0,w*scale,h*scale);
  ctx.canvas.toBlob(b=>b?save(b,'png'):$('info').textContent='请改用 SVG 导出。');
 }catch{$('info').textContent='导出失败，请尝试保存大纲。'}
}
$('picture').onclick=()=>exportMap(true);$('vector').onclick=()=>exportMap(false);
new ResizeObserver(()=>{if(mm.state.data)mm.fit()}).observe(svg);update();
