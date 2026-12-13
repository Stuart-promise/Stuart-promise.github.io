const $=id=>document.getElementById(id);
const names='梅花木簪 银丝梳 翡翠步摇 金蝶钗 凤冠 春茶 青瓷杯 青花壶 玉提梁 御茶全席 丝线 绫罗 绣香囊 云锦 霞帔 花苗 芍药 花束 花篮 锦绣盆景 妆奁 茶罐 织机 花洒 宝箱'.split(' ');
const groups=['珠翠','茶事','锦衣','花木'];
const chapters=[
 ['旧门环',12,'织造局失火那夜，你在旧苑捡到一枚烧黑的门环。醒来却回到了大火前七日。修好门扉，或许能找到那位送信人。',0,2],
 ['雨中茶亭',24,'门外站着茶娘阿芷。她递来半封湿透的信，纸上隐约可见一只金蝶。先替她安一处避雨的地方。',6,7],
 ['绣房灯影',36,'金蝶是绣房的暗记。新来的绣娘说，库簿上的绸缎少了三匹。重开绣房，查一查封存的账册。',12,13],
 ['花下密匣',48,'账册夹着一叶干花。你循香找到荒废的花圃，石阶底下藏着一只铜匣。',18,19],
 ['凤台清音',68,'匣中是失传的凤纹图样，也是三匹锦缎的去向。有人想用一把火掩盖盗卖的证据。你决定在宫宴上揭开真相。',3,4],
 ['重华春宴',88,'你请来所有工匠，把凤纹绣成一幅长卷。宫宴当晚，御史带走了冒领锦缎的管事。旧苑的新匾上，该刻下怎样的心愿？',9,14]
];
const key='pet234:fengque:v1:'+ (window.PetAccount?.owner||'guest');
const icon=n=>'<i aria-hidden="true" style="--x:'+n%5*25+'%;--y:'+Math.floor(n/5)*25+'%"></i>';
const tools=[20,21,22,23],source=n=>n>=20&&n<24,level=n=>n%5+1;
function fresh(){
 const b=Array(63).fill(-2);
 for(let y=1;y<7;y++)for(let x=1;x<=5;x++)b[y*7+x]=-1;
 for(const [i,n] of [[8,20],[9,0],[10,0],[12,21],[16,5],[18,5],[23,10],[25,15],[30,10],[31,10],[33,15],[37,15],[39,11],[43,22],[47,23]])b[i]=n;
 return {b,energy:60,stamp:Date.now(),coins:0,orders:[1,6],done:0,bag:[],seen:[0,5,10,11,15],decor:[],gift:'',night:false};
}
let s=fresh(),sel=-1,previous,timeout,drag,flash=-1;
try{const raw=JSON.parse(localStorage.getItem(key));if(raw?.b?.length===63)s=raw}catch{}
function save(){
 try{localStorage.setItem(key,JSON.stringify(s));$('save').textContent=(window.PetAccount?.session?'账号独立':'游客')+' · 本机自动存档　/　凤阙重华 1.0'}
 catch{$('save').textContent='无法保存，请检查浏览器存储空间'}
}
window.addEventListener('storage',e=>{if(e.key===key&&e.newValue){s=JSON.parse(e.newValue);previous=null;sel=-1;$('modal').close();render()}});
function toast(msg){clearTimeout(timeout);$('toast').textContent=msg;$('toast').hidden=false;timeout=setTimeout(()=>$('toast').hidden=true,1800)}
function replenish(){
 const n=Math.floor((Date.now()-s.stamp)/60000);
 if(n>0&&s.energy<60){s.energy=Math.min(60,s.energy+n);s.stamp+=60000*n;save()}
 $('energy').textContent='⚡ '+s.energy+(s.energy<60?' · '+(60-Math.floor((Date.now()-s.stamp)/1000))+'s':'');
}
function remember(){previous=JSON.stringify(s)}
function commit(i=-1){
 sel=-1;flash=i;for(const n of s.b)if(n>=0&&n<20&&!s.seen.includes(n))s.seen.push(n);
 save();render();
}
const reward=n=>[4,12,23,42,75][n%5];
function render(){
 replenish();
 $('rank').textContent='苑 '+(s.decor.length+1)+' 级';$('silver').textContent='银 '+s.coins;
 $('visit').textContent=s.decor.length<6&&s.coins>=chapters[s.decor.length][1]?'可修缮 ✦':'春庭宫苑 ›';
 $('orders').replaceChildren();
 s.orders.forEach((n,k)=>{
  const b=document.createElement('button'),ok=s.b.includes(n);
  b.className='order'+(ok?' ready':'');b.innerHTML=icon(n)+'<span>'+['尚仪局','长春殿'][k]+' · '+names[n]+'<br><em>'+(ok?'交付':'查看')+'　银 +'+reward(n)+'</em></span>';
  b.onclick=()=>deliver(k);$('orders').append(b);
 });
 const chosen=s.b[sel];
 const pair=s.b.findIndex((n,i)=>n>=0&&n<20&&level(n)<5&&s.b.indexOf(n)!==i);
 const teach=s.done===0&&s.b[9]===0&&s.b[10]===0;
 $('tip').textContent=teach?'将两支梅花木簪叠在一起，合成银丝梳。':
 s.decor.length<6&&s.coins>=chapters[s.decor.length][1]?'银两已足，点「宫苑」推进故事。':
 s.orders.some(n=>s.b.includes(n))?'上方有可交付的委托，点击领取银两。':
 pair>=0?'合成相同物品，震开四周的封格。':'点击带闪电的器具，消耗 1 体力取物。';
 $('board').replaceChildren();
 s.b.forEach((n,i)=>{
  const b=document.createElement('button');b.dataset.i=i;
  b.className='cell'+(n===-2?' lock'+(i%8===0?' bonus':''):'')+(source(n)?' source':'')+(i===sel?' chosen':chosen===n&&n>=0&&n<20&&level(n)<5?' pair':'')+(teach&&(i===9||i===10)?' prompt':'')+(i===flash?' pop':'');
  b.setAttribute('aria-label',names[n]||(n===-2?'封格':'空格'));
  if(n>=0)b.innerHTML=icon(n);
  b.onclick=e=>{if(e.detail===0)tap(i)};
  $('board').append(b);
 });
 flash=-1;
 const item=chosen>=0&&chosen<20;
 $('store').disabled=$('sell').disabled=!item;
 $('sell').textContent=item?'售 +'+level(chosen):'出售';
 $('detail').innerHTML=item?'<strong>'+names[chosen]+' · '+level(chosen)+'级</strong>'+(level(chosen)===5?'已达最高级':'合成 → '+names[chosen+1]):
 '<strong>已完成 '+s.done+' 份委托</strong>点器具取物 · 拖动或点选合成';
 $('bag').textContent='库房 '+s.bag.length;$('undo').disabled=!previous;
}
function deliver(k){
 const n=s.orders[k],i=s.b.indexOf(n);
 if(i<0){
  const g=Math.floor(n/5);catalog(g);
  $('content').querySelector('p').textContent='委托需要「'+names[n]+'」。点棋盘上的「'+names[20+g]+'」取物，按下方顺序两两合成。';
  const b=document.createElement('button');b.className='action';b.textContent='找一下'+names[20+g];
  b.onclick=()=>{$('modal').close();sel=-1;render();board.children[s.b.indexOf(20+g)].classList.add('prompt')};
  $('content').querySelector('p').after(b);return;
 }
 remember();s.b[i]=-1;s.coins+=reward(n);s.done++;
 let next=(s.done+1)%4*5+Math.min(4,1+Math.floor(Math.random()*Math.min(4,1+Math.floor(s.done/3))));
 if(next===s.orders[1-k])next=(next+5)%20;
 s.orders[k]=next;commit();toast('委托完成 · 银两 +'+reward(n));
}
function openAround(i){
 for(const d of [-7,-1,1,7]){
  const j=i+d;if(s.b[j]!==-2||Math.abs(j%7-i%7)>1)continue;
  s.b[j]=j%8===0?24:(j%4)*5;
 }
}
function place(a,b){
 const n=s.b[a],m=s.b[b];
 if(a===b||n<0||m===-2)return;
 remember();
 if(n===m&&n<20&&level(n)<5){
  s.b[b]++;s.b[a]=-1;openAround(b);toast('合成 · '+names[n+1]);
 }else{[s.b[a],s.b[b]]=[m,n]}
 commit(b);
}
function tap(i){
 const n=s.b[i];
 if(n===-2)return toast('在相邻格合成即可解锁，星纹格藏有宝箱。');
 if(sel>=0){if(sel===i){sel=-1;render()}else place(sel,i);return}
 if(n===24){remember();s.energy=Math.min(60,s.energy+12);s.coins+=8;s.b[i]=-1;commit();toast('宝箱开启 · 银 +8，恢复至多 12 体力');return}
 if(source(n)){
  replenish();if(!s.energy)return toast('每分钟恢复 1 点，也可以领取俸禄。');
  const j=s.b.map((x,j)=>j).filter(j=>s.b[j]===-1).sort((a,b)=>distance(i,a)-distance(i,b))[0];
  if(j===undefined)return toast('盘面已满，请先合成、入库或出售。');
  remember();if(s.energy===60)s.stamp=Date.now();s.energy--;
  s.b[j]=(n-20)*5+(Math.random()<.12?1:0);commit(j);return;
 }
 if(n>=0){sel=i;render()}
}
function distance(a,b){return Math.abs(a%7-b%7)+Math.abs(Math.floor(a/7)-Math.floor(b/7))}
const board=$('board');
board.onpointerdown=e=>{
 const cell=e.target.closest('.cell');if(!cell||drag||e.button!==0)return;
 board.setPointerCapture(e.pointerId);
 drag={id:e.pointerId,i:+cell.dataset.i,x:e.clientX,y:e.clientY};
};
board.onpointermove=e=>{
 if(drag?.id!==e.pointerId||s.b[drag.i]<0)return;
 if(!drag.ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>7){
  drag.ghost=board.children[drag.i].firstElementChild.cloneNode();drag.ghost.id='ghost';document.body.append(drag.ghost);
 }
 if(drag.ghost)Object.assign(drag.ghost.style,{left:e.clientX+'px',top:e.clientY+'px'});
};
board.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return;
 const {i,ghost}=drag;drag=null;ghost?.remove();
 const cell=document.elementFromPoint(e.clientX,e.clientY)?.closest('.cell');
 if(cell){if(ghost)place(i,+cell.dataset.i);else tap(+cell.dataset.i)}
};
board.onlostpointercapture=board.onpointercancel=e=>{if(drag?.id===e.pointerId){drag.ghost?.remove();drag=null}};
$('undo').onclick=()=>{if(previous){s=JSON.parse(previous);previous=null;commit()}};
$('sell').onclick=()=>{remember();s.coins+=level(s.b[sel]);s.b[sel]=-1;commit()};
$('store').onclick=()=>{if(s.bag.length>=8)return toast('库房已满');remember();s.bag.push(s.b[sel]);s.b[sel]=-1;commit()};
function show(title,html){
 $('content').innerHTML='<h2>'+title+'</h2>'+html;
 if(!$('modal').open)$('modal').showModal();
 $('modal').scrollTop=0;
}
function bag(){
 show('内务库 · '+s.bag.length+' / 8','<p>选中盘上物品可入库。点击下方藏品取回。</p><div class="row">'+s.bag.map(n=>'<button>'+icon(n)+names[n]+'</button>').join('')+'</div>');
 $('content').querySelectorAll('button').forEach((b,k)=>b.onclick=()=>{
  const i=s.b.indexOf(-1);if(i<0){b.textContent='盘面已满';return}
  remember();s.b[i]=s.bag.splice(k,1)[0];commit(i);$('modal').close();
 });
}
$('bag').onclick=bag;
function catalog(first=0){
 show('百物谱 · '+s.seen.length+' / 20','<p>点击对应器具取物，两件同级合成下一件。金色底纹为已收集。</p>'+tools.map((_,i)=>{
  const g=(first+i)%4;
  return '<h3>'+groups[g]+' · 来自'+names[20+g]+'</h3><div class="row">'+[0,1,2,3,4].map(k=>{
   const n=g*5+k;return '<button style="'+(s.seen.includes(n)?'':'background:#eee;filter:grayscale(.8)')+'" disabled>'+icon(n)+names[n]+'</button>';
  }).join('')+'</div>';
 }).join(''));
}
$('book').onclick=()=>catalog();
$('energy').onclick=$('gift').onclick=()=>{
 const day=new Date(Date.now()+28800000).toISOString().slice(0,10);
 show('每日俸禄','<p>每日一次，领取 15 银两并补满体力。体力上限 60，每分钟恢复 1 点，离线也能恢复。</p><button class="action" id="claim">领取俸禄</button>');
 if(day===s.gift){$('claim').disabled=true;$('claim').textContent='今日已领取'}
 $('claim').onclick=()=>{previous=null;s.energy=60;s.coins+=15;s.gift=day;commit();$('modal').close();toast('俸禄已领取')};
};
function garden(){
 const k=s.decor.length,c=chapters[k];
 show('春庭旧梦 · '+k+' / 6','<div class="garden '+(s.night?'night':'')+'">'+(k?'<span class="lamp"></span><span class="lamp r"></span>':'')+s.decor.map((n,i)=>'<i style="left:'+[5,32,73,19,57,43][i]+'%;top:'+ [52,42,35,69,61,73][i]+'%;--x:'+n%5*25+'%;--y:'+Math.floor(n/5)*25+'%"></i>').join('')+'</div><button class="action" id="night">'+(s.night?'日景':'夜景')+'</button> 现银 '+s.coins+
 (c?'<h3>第 '+(k+1)+' 折 · '+c[0]+'</h3><p>'+c[2]+'</p><p>择一陈设 · 修缮需 '+c[1]+' 银'+(s.coins<c[1]?'，还差 '+(c[1]-s.coins)+' 银':'')+'</p><div class="row">'+c.slice(3).map(n=>'<button data-decor="'+n+'" '+(s.coins<c[1]?'disabled':'')+'>'+icon(n)+names[n]+'</button>').join('')+'</div>':
 '<h3>卷一终 · '+(s.decor[5]===9?'四海同春':'锦衣传世')+'</h3><p>'+(s.decor[5]===9?'你把春庭辟作茶社，宫人也能在此歇脚。每一盏春茶里，都有故人的笑声。':'你把春庭改作绣学，招收无家可归的绣娘。此后每一件凤纹锦衣，都绣着工匠自己的名字。')+' 仍可继续完成委托，收齐百物谱。</p>')+'<p><button id="return" class="action">返回合成</button></p>');
 $('night').onclick=()=>{s.night=!s.night;previous=null;save();garden();render()};
 $('return').onclick=()=>$('modal').close();
 document.querySelectorAll('[data-decor]').forEach(b=>b.onclick=()=>{
  if(s.coins<c[1])return;
  previous=null;s.coins-=c[1];s.decor.push(+b.dataset.decor);s.energy=Math.min(60,s.energy+20);commit();garden();
 });
}
$('visit').onclick=$('home').onclick=garden;
$('help').onclick=()=>show('织造司手札','<p>一、点击金色器具，消耗体力产出首饰、茶具、丝织品或花木。拖动器具可以换位置。</p><p>二、拖动两件相同物品重叠，或依次点选它们。合成会解锁相邻封格，星纹格内有宝箱。</p><p>三、点击上方委托查看配方。满足条件后点绿色委托交付，赚取银两修缮宫苑。银两仅用于本游戏。</p><p>四、选中物品可入库或出售。撤回只保留最近一步，修缮和领俸不可撤回。</p><p>本机按账号保存进度，请勿清除浏览器数据。</p>');
render();save();setInterval(replenish,1000);
