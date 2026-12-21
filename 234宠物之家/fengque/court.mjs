import {options,descriptions,mist} from './estate.mjs?v=18';
import {gates,patrons,cap,rank,threshold,experience,request} from './progress.mjs';
import {settings,sound} from './music.mjs?v=16';
import {sites,mountMap} from './garden.mjs?v=16';
const $=id=>document.getElementById(id);
const names=('玉梳 双妆刷 妆刷筒 粉饼盒 桃心胭脂 海棠盘 玫瑰膏 莲花粉盒 花露瓶 锦妆匣 珠玉妆盒 凤冠宝匣 '+
 '白玉轮 碧玉轮 金玉轮 琥珀轮 粉晶轮 彩珠轮 珊瑚轮 '+
 '绿花帕 青荷肚兜 蓝衫 粉衫 橙袄 鹅黄袄 雪绒袄 紫锦袍 朱红袍 云蓝宫装 金绣礼服 凤袍 '+
 '软履 蓝布鞋 青绣鞋 紫缎鞋 红珠鞋 金玉履 凤翎履 '+
 '药片包 药材碟 药材盘 药材匣 药方 '+
 '丹丸 双丸碟 三丸台 青花药瓶 朱封药罐 云纹药壶 青瓷汤盏 药茶盘 玉药套盏 金匮药箱 '+
 '小花苞 双花枝 白瓷花 青瓶花 碧玉花瓶 桃粉花束 锦绣花篮 '+
 '金团 千层酥 绿豆糕 豌豆黄 寿桃 豆沙卷 荷花酥 月饼 花锦拼盘 御宴糕塔 '+
 '御膳盘 花树 梳妆匣 药碾 裁缝车 宝箱').split(' ');
const paths=[
 {title:'妆奁',start:0,size:12,tool:72,rate:85},
 {title:'药方',start:38,size:5,tool:73,rate:100},
 {title:'衣服',start:19,size:12,tool:74,rate:80},
 {title:'滚轮',start:12,size:7,tool:72,rate:15},
 {title:'鞋履',start:31,size:7,tool:74,rate:20},
 {title:'药丸',start:43,size:10,tool:42,rate:100},
 {title:'鲜花',start:53,size:7,tool:71,rate:100},
 {title:'料理',start:60,size:10,tool:70,rate:100}
];
const route=n=>paths.findIndex(p=>n>=p.start&&n<p.start+p.size);
const source=n=>n===42||n>=72&&n<=74,level=n=>n-paths[route(n)].start+1;
const canMerge=n=>n>=0&&n<70&&level(n)<paths[route(n)].size;
const batches={get 70(){const [n,m]=kitchen();return [n,m*60000]},71:[8,300000]};
function install(){
 for(const id of [70,71]){
  if(s.b.includes(id))continue;
  let j=s.b.indexOf(-1);

  if(j>=0)s.b[j]=id;
 }
}
function remaining(id){
 const batch=s.batch[id];
 return batch.until&&Date.now()>=batch.until?batches[id][0]:batch.left;
}
function spend(id){
 const left=remaining(id)-1;
 s.batch[id]={left,until:left?0:Date.now()+batches[id][1]};
}
function label(id){
 const seconds=Math.max(0,Math.ceil((s.batch[id].until-Date.now())/1000));
 return remaining(id)?'余 '+remaining(id):Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
}
function grow(){
 for(const el of board.querySelectorAll('[data-stock]'))el.textContent=label(+el.dataset.stock);
 if(document.hidden||main.hidden||drag||sel>=0||$('modal').open||!remaining(71))return;
 const i=s.b.indexOf(71);
 if(i<0)return;
 const j=s.b.findIndex((n,j)=>n===-1&&distance(i,j)===1);
 if(j<0)return;
 s.b[j]=53;spend(71);commit();fly(53,board.children[i],board.children[j]);sound(86);
}

function produce(tool){
 let roll=Math.random()*100;
 for(const path of paths)if(path.tool===tool&&(roll-=path.rate)<0)return path.start;
}
const key='pet234:game:fengque:main';
const legacy='pet234:fengque:v1:';
try{
 for(const k of Object.keys(localStorage))if(k.startsWith(legacy))localStorage.removeItem(k);
}catch{}
const account=window.PetAccount;
let storage;
try{
 storage=await account.open('fengque');
}catch{
 if(!account||account.session){
  $('hint').textContent='账号服务暂不可用，点击重新连接';
  $('hint').style.pointerEvents='auto';$('hint').onclick=()=>location.reload();
  throw Error('云存档未就绪');
 }
 storage=localStorage;
}
const oldIcon=n=>'<i aria-hidden="true" style="--x:'+n%5*25+'%;--y:'+Math.floor(n/5)*25+'%"></i>';
const icon=n=>n===75?'<i class="treasure">🎁</i>':oldIcon(n%25).replace('style="','style="--sheet:url(sheet'+Math.floor(n/25)+'.webp);');
const decorIds=[0,1,8,10,11,47,48,49,50,51,19,20,21,23,30,53,54,55,57,59];
const decorIcon=n=>icon(decorIds[n]),decorNames=decorIds.map(n=>names[n]);
function fresh(){
 const b=Array(63).fill(-1);
 for(let i=0;i<b.length;i++){
  if(i>=7&&i<49&&i%7>0&&i%7<6)continue;
  const path=paths[[0,1,2,5,6,7,3,4][(i+5)%8]];
  b[i]=-3-path.start-1-(Math.floor(i/4)%Math.min(4,path.size-2));
 }
 for(const [i,n] of [[8,72],[9,0],[10,0],[11,70],[12,73],[15,71],[16,38],[18,38],[23,19],[25,12],[30,19],[31,19],[33,31],[37,31],[39,20],[43,74]])b[i]=n;
 return {edition:16,b,energy:60,stamp:Date.now(),coins:0,orders:[[1],[39],[40],[20,19],[61],[13],[54],[39,1]],done:0,bag:[],seen:[0,38,19,20,12,31],gift:'',night:false,xp:0,built:{},story:0,page:{},finished:{},batch:{70:{left:4,until:0},71:{left:8,until:0}},estate:{next:{},left:0,friend:null,merges:0}};
}
function readState(){
 const raw=storage.getItem(key);
 if(!raw)return supply(fresh());
 const data=JSON.parse(raw);
 if(data.edition!==16||data.b?.length!==63)throw Error('存档格式不符，未覆盖原存档');
 return supply(data);
}
let s=readState(),sel=-1,previous,timeout,drag,flash=-1;
const target=n=>n<=-3?-3-n:n;
const matches=(a,b)=>canMerge(a)&&a===target(b);
const grade=()=>rank(s.xp);
const opened=i=>i in s.built||grade()>=gates[i];
const storyGates=[1,1,2,3,4,5,7,9,12,15,18,22,26,30,34,39,44,47,54,60,68,74];
const price=i=>i===0?0:6+i*3;
const available=()=>s.story<storyGates.length&&grade()>=storyGates[s.story]&&s.coins>=price(s.story);
function status(){
 const text={guest:'游客 · 本机存档',synced:'云存档已同步',pending:'已存本机 · 等待云同步',conflict:'云端冲突 · 请到账号中心处理',offline:'离线 · 本机存档',expired:'请重新登录','storage-error':'存储空间不足'};
 $('save').textContent=(text[account.syncState('fengque')]||'正在同步')+'　/　凤阙重华 1.8';
}
function save(){
 try{storage.setItem(key,JSON.stringify(s));status()}
 catch{$('save').textContent='保存失败，请检查账号和存储空间'}
}
function reloadState(){
 const next=readState();
 if(JSON.stringify(next)===JSON.stringify(s))return;
 s=next;previous=null;sel=-1;$('modal').close();render();
}
window.addEventListener('storage',e=>{
 if(e.key?.startsWith(legacy)&&e.newValue)localStorage.removeItem(e.key);
 if(!account.session&&e.key===key)reloadState();
});
window.addEventListener('pet-account-data',e=>{if(e.detail?.endsWith(':fengque'))reloadState()});
window.addEventListener('pet-account-status',status);
window.addEventListener('pagehide',()=>account.flushBeforeExit('fengque'));

function toast(msg){clearTimeout(timeout);$('toast').textContent=msg;$('toast').hidden=false;timeout=setTimeout(()=>$('toast').hidden=true,1800)}
function buff(){
 const left=Math.ceil((s.kit.until-Date.now())/1000);
 $('pouch').textContent=left>0?'双倍'+left+'s':'道具';
}
function replenish(){
 buff();
 const n=Math.floor((Date.now()-s.stamp)/4000);
 if(n>0&&s.energy<60){s.energy=Math.min(60,s.energy+n);s.stamp+=4000*n;save()}
 $('energy').textContent='⚡ '+s.energy+(s.energy<60?' · '+(4-Math.floor((Date.now()-s.stamp)/1000))+'s':'');
 $('power').textContent='⚡ '+s.energy;
}
function remember(){previous=JSON.stringify(s)}
function commit(i=-1){
 install();sel=-1;flash=i;for(const n of s.b)if(n>=0&&n<70&&!s.seen.includes(n))s.seen.push(n);
 save();render();
}
const reward=n=>[4,12,23,42,75,134,242,435,783,1410,2538,4568][level(n)-1]*([3,4,5,7].includes(route(n))?2:1);
function render(){
 replenish();
 $('rank').textContent='苑 '+grade()+' 级';$('silver').textContent='银 '+s.coins;
 $('visit').textContent=available()?'解锁剧情 ✦':'春庭宫苑 ›';
 if(!$('world').hidden)drawMap();
 const lv=grade(),earned=s.xp-threshold(lv),need=threshold(lv+1)-threshold(lv);
 $('xp').value=lv===100?100:earned*100/need;
 $('rank').textContent=lv===100?'满级':lv+'级 '+earned+'/'+need;
 commissionList();
 const chosen=s.b[sel];
 const pair=s.b.findIndex((n,i)=>canMerge(n)&&s.b.indexOf(n)!==i);
 const teach=s.done===0&&s.b[9]===0&&s.b[10]===0;
 $('tip').textContent=teach?'将两把玉梳叠在一起，合成双妆刷。':
 available()?'银两已足，点「宫苑」推进故事。':
 s.orders.some(items=>inspect(items).ok)?'左右滑动查看委托，点交付赚银两和经验。':
 pair>=0?'合成相同物品，同级同款可揭帘。':'点击带闪电的器具，消耗 1 体力取物。';
 $('board').replaceChildren();
 s.b.forEach((n,i)=>{
  const b=document.createElement('game-key');b.dataset.i=i;
  b.className='cell'+(n<=-3?' curtain':'')+(source(n)?' source':'')+(i===sel?' chosen':matches(chosen,n)?' pair':'')+(i===flash?' pop':'');
  b.setAttribute('aria-label',n<=-3?'待解锁 · '+names[target(n)]:names[n]||'空格');
  if(n!==-1)b.innerHTML=icon(target(n));
  if(n===42)b.innerHTML+='<small class="charges">'+(s.kit.uses[i]??32)+'</small>';
  if(batches[n])b.innerHTML+='<small data-stock="'+n+'">'+label(n)+'</small>';
  b.onclick=e=>{if(e.detail===0)tap(i)};
  $('board').append(b);
 });
 flash=-1;
 const item=chosen>=0&&chosen<70;
 $('store').disabled=$('sell').disabled=!item;
 $('sell').textContent=item?'售 +'+level(chosen):'出售';
 $('detail').innerHTML=item?'<strong>'+names[chosen]+' · '+level(chosen)+'级</strong>'+(!canMerge(chosen)?'已达最高级':'合成 → '+names[chosen+1]):
 '<strong>已完成 '+s.done+' 份委托</strong>'+(perks()||'点器具取物 · 拖动或点选合成');
 $('bag').textContent='库房 '+s.bag.length;$('undo').disabled=!previous;
}
function inspect(items,k=-1){
 const boardCopy=s.b.slice(),bagCopy=s.bag.slice();
 const slots=items.map(n=>{
  const i=boardCopy.indexOf(n);
  if(i>=0){boardCopy[i]=-1;return {i}}
  const j=bagCopy.indexOf(n);
  if(j>=0){bagCopy[j]=-1;return {j}}
  return null;
 });
 const extra=bonus(k);
 return {slots,ok:slots.every(Boolean),silver:items.reduce((sum,n)=>sum+reward(n),0)*extra.silver+(extra.friend?50:0),xp:experience(items,level)*extra.xp};
}
function commissionList(){
 const list=$('orders'),x=list.scrollLeft;
 list.replaceChildren();
 s.orders.forEach((items,k)=>{
  const {slots,ok,silver,xp}=inspect(items,k);
  const b=document.createElement('game-key');
  b.className='order'+(ok?' ready':'');
  b.setAttribute('aria-label',patrons[k]+' '+items.map((n,j)=>names[n]+(slots[j]?' 已有':' 缺少')).join('、')+' 银 '+silver+' 经验 '+xp+(ok?' 交付':' 查看'));
  b.innerHTML='<span class="portrait" style="background-position:'+k%4*100/3+'% '+Math.floor(k/4)*100+'%"></span><span class="patron">'+patrons[k]+'</span>'+
   '<span class="needs">'+items.map((n,j)=>'<span class="need '+(slots[j]?'have':'')+'" title="'+names[n]+'">'+icon(n)+'</span>').join('')+'</span>'+
   '<span class="pay">银 '+silver+' · 经验 '+xp+'</span><em>'+(ok?'交付':'查看')+'</em>';
  b.onclick=()=>deliver(k);list.append(b);
 });
 list.scrollLeft=x;
}
function deliver(k,token=false){
 const items=s.orders[k],{slots,ok,silver,xp}=inspect(items,k);
 if(!ok&&!token){
  const n=items[slots.indexOf(null)],g=route(n),tool=paths[g].tool,locate=tool===42&&!s.b.includes(42)?73:tool;
  catalog(g);
  $('content').querySelector('p').textContent=patrons[k]+'需要 '+items.map((id,j)=>names[id]+(slots[j]?' ✓':'')).join('、')+'。'+(tool===71?'花树在十字空格自动落花。':tool===42?'药碾产药材，合成五级药方再点取药丸。':'点击「'+names[tool]+'」获取材料，合成「'+names[n]+'」。');
  const b=document.createElement('game-key');b.className='action';b.textContent='找一下'+names[locate];
  b.onclick=()=>{$('modal').close();sel=-1;render();board.children[s.b.indexOf(locate)]?.classList.add('prompt')||(!s.b.includes(locate)&&toast('请腾空棋格安放器具'))};
  $('content').querySelector('p').after(b);return;
 }
 const order=$('orders').children[k],before=grade();
 if(token)previous=null;else remember();
 if(!token)slots.forEach(({i,j},index)=>{
  fly(items[index],i===undefined?$('bag'):board.children[i],order);
  if(i===undefined)s.bag[j]=-1;else s.b[i]=-1;
 });
 s.bag=s.bag.filter(n=>n!==-1);
 if(s.estate.left)s.estate.left--;
 if(s.estate.friend===k){s.estate.friend=null;s.energy=Math.min(60,s.energy+20)}
 s.coins+=silver;s.done++;s.kit.marks++;s.xp=Math.min(cap,s.xp+xp);
 sound(69,74,81,86);
 let next;
 for(let tries=0;tries<12;tries++){
  next=request(k,grade(),paths);
  if(!s.orders.some(old=>String(old)===String(next)))break;
 }
 s.orders[k]=next;commit();
 motion($('orders').children[k],[{opacity:0,transform:'translateX(24px)'},{opacity:1,transform:'none'}],300,230);
 motion($('silver'),[{transform:'scale(1)'},{transform:'scale(1.2)'},{transform:'scale(1)'}],300,240);
 const unlocked=sites.filter((_,i)=>gates[i]>before&&gates[i]<=grade());
 toast('印记 +1 · 银 +'+silver+' · 经验 +'+xp+(grade()>before?' · 升至 '+grade()+' 级':'')+unlocked.map(site=>' · '+site[0]+'开放').join(''));
}
function progress(){
 const lv=grade();
 show('宫苑 · '+lv+' 级','<p>已完成 '+s.done+' 份委托，累计经验 '+s.xp+' / '+cap+'。'+(lv===100?'已满级。':'距下一级还需 '+(threshold(lv+1)-s.xp)+' 经验。')+'</p><p>左右滑动查看八位来客。棋盘和库房中的物品均可用于交付。绿色对勾表示已有，交付后物品将被收走。</p>'+sites.map(([name],i)=>'<div class="line">'+name+'<span>'+(opened(i)?'已开放':gates[i]+' 级开放')+'</span></div>').join(''));
}
$('rank').onclick=$('grade').onclick=progress;
$('orders').onwheel=e=>{
 const list=e.currentTarget;
 if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){
  const old=list.scrollLeft;list.scrollLeft+=e.deltaY;
  if(old!==list.scrollLeft)e.preventDefault();
 }
};

const mobileBoard=matchMedia('(any-pointer:coarse), (max-width: 760px)');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function motion(el,frames,duration,delay=0){
 if(reduced.matches||!el?.animate)return;
 try{
  const anim=el.animate(frames,{duration,delay,easing:'ease-out',fill:'backwards'});
  setTimeout(()=>{if(anim.playState!=='finished')anim.cancel()},duration+delay+100);
  return anim;
 }catch{return}
}
function transient(el,frames,duration){
 document.body.append(el);
 const animation=motion(el,frames,duration);
 if(animation){animation.onfinish=animation.oncancel=()=>el.remove();setTimeout(()=>el.remove(),duration+100)}
 else el.remove();
}
function doors(){
 if(reduced.matches)return;
 for(const side of [-1,1]){
  const panel=document.createElement('div');
  panel.className='gate '+(side<0?'west':'east');
  transient(panel,[{transform:'none'},{transform:'translateX('+side*102+'%)'}],470);
 }
}
function fly(n,from,to){
 if(reduced.matches)return;
 if(mobileBoard.matches){
  motion(to.querySelector('i'),[{transform:'scale(.72)'},{transform:'scale(1.07)'},{transform:'none'}],240);
  return;
 }
 const a=from.getBoundingClientRect(),b=to.getBoundingClientRect();
 const dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height/2-a.top-a.height/2;
 const el=document.createElement('div');
 el.className='flight';el.innerHTML=icon(n);
 Object.assign(el.style,{left:a.left+'px',top:a.top+'px',width:a.width+'px'});
 transient(el,[{transform:'scale(.78)'},{transform:'translate('+dx*.45+'px,'+(dy*.45-26)+'px) scale(1.12)'},{transform:'translate('+dx+'px,'+dy+'px) scale(.8)'}],290);
}
let turn=0;
function hintPair(){
 if(main.hidden||document.hidden||drag||sel>=0||$('modal').open)return;
 const pairs=[];
 for(let i=0;i<s.b.length;i++){
  const j=s.b.findIndex((m,j)=>j!==i&&(j>i||m<=-3)&&matches(s.b[i],m));
  if(j>=0)pairs.push([i,j]);
 }
 if(!pairs.length)return;
 for(const i of pairs[turn++%pairs.length]){
  const cell=board.children[i];
  if(reduced.matches){
   cell.classList.add('pair');setTimeout(()=>cell.classList.remove('pair'),700);
  }else{
   motion(cell.firstChild,['none','translateY(-13%) rotate(-9deg)','translateY(-6%) rotate(8deg)','translateY(-10%) rotate(-4deg)','none'].map(transform=>({transform})),540);
   motion(cell,[{outline:'0 solid transparent'},{outline:'3px solid #ec9c24'},{outline:'0 solid transparent'}],580);
  }
 }
}
function place(a,b,dragged=false){
 const n=s.b[a],m=s.b[b];
 if(a===b||n<0)return;
 if(m<=-3&&!matches(n,m))return toast('需同款同级的「'+names[target(m)]+'」才能揭帘');
 remember();
 if(matches(n,m)){
  if(!dragged)fly(n,board.children[a],board.children[b]);
  if(8 in s.built)s.estate.merges++;
  sound(74,78,81);s.b[b]=n+1;s.b[a]=-1;commit();
  const cell=board.children[b];
  const delay=dragged||mobileBoard.matches?0:190;
  motion(cell.firstChild,[{transform:'scale(.3)',opacity:.4},{transform:'scale(1.26)',opacity:1},{transform:'scale(.92)'},{transform:'none'}],330,delay);
  const burst=document.createElement('span');
  burst.className='burst';cell.append(burst);
  burst.style.animationDelay=delay+'ms';
  if(m<=-3){
   const veil=document.createElement('span');veil.className='curtain lift';cell.append(veil);
   veil.style.animationDelay=delay+'ms';
  }
  toast((m<=-3?'揭帘合成':'合成')+' · '+names[n+1]);
 }else{
  const dx=board.children[b].offsetLeft-board.children[a].offsetLeft;
  const dy=board.children[b].offsetTop-board.children[a].offsetTop;
  const uses=s.kit.uses;
  [uses[a],uses[b]]=[uses[b],uses[a]];
  [s.b[a],s.b[b]]=[m,n];commit();
  for(const [index,k] of [[a,1],[b,-1]]){
   if(dragged&&index===b)continue;
   motion(board.children[index].firstChild,mobileBoard.matches?[{transform:'scale(.8)'},{transform:'none'}]:[{transform:'translate('+dx*k+'px,'+dy*k+'px)'},{transform:'none'}],190);
  }
 }
}

function tap(i){
 const n=s.b[i];
 if(n<=-3){
  if(sel>=0)return place(sel,i);
  const item=target(n);
  return toast('将 '+level(item)+' 级「'+names[item]+'」移到这里，合成「'+names[item+1]+'」');
 }
 if(sel>=0){if(sel===i){sel=-1;render()}else place(sel,i);return}
 if(n===75){remember();s.energy=Math.min(60,s.energy+12);s.coins+=8;s.b[i]=-1;commit();toast('宝箱开启 · 银 +8，恢复至多 12 体力');return}
 if(n===71)return toast('十字空位自动落花 · '+label(n)+' · 每轮 8 朵，冷却 5 分钟');
 if(n===70&&!remaining(n))return toast('御膳盘冷却中 · '+label(n));
 if(source(n)||n===70){
  replenish();if(n!==70&&!s.energy)return toast('每 4 秒恢复 1 点，也可以领取俸禄。');
  const j=s.b.map((x,j)=>j).filter(j=>s.b[j]===-1).sort((a,b)=>distance(i,a)-distance(i,b))[0];
  if(j===undefined)return toast('盘面已满，请先合成、入库或出售。');
  const double=s.kit.until>Date.now();
  const other=double?s.b.findIndex((x,k)=>k!==j&&x===-1):-1;
  if(double&&other<0)return toast('双倍生产需要两个空格');
  remember();if(n===70)spend(n);else{if(s.energy===60)s.stamp=Date.now();s.energy--}
  s.b[j]=produce(n);
  if(double)s.b[other]=s.b[j];
  const spent=n===42&&(s.kit.uses[i]=(s.kit.uses[i]??32)-1)===0;
  if(spent){s.b[i]=-1;delete s.kit.uses[i];toast('药方已用尽，请重新合成')}
  commit();sound(69,76);
  if(!spent)fly(s.b[j],board.children[i],board.children[j]);
  if(!mobileBoard.matches)motion(board.children[j].firstChild,[{opacity:0},{opacity:0,offset:.72},{opacity:1}],360);
  if(!spent)motion(board.children[i].firstChild,[{transform:'scale(1)'},{transform:'scale(.84) rotate(-9deg)'},{transform:'scale(1.1)'},{transform:'none'}],280);
  return;
 }
 if(n>=0){sel=i;render()}
}
function distance(a,b){return Math.abs(a%7-b%7)+Math.abs(Math.floor(a/7)-Math.floor(b/7))}
const board=$('board');
function resetMotion(){
 drag?.ghost?.remove();drag=null;
 document.querySelectorAll('.flight,.gate,#ghost').forEach(el=>el.remove());
 board.getAnimations?.({subtree:true}).forEach(anim=>anim.cancel());
}
for(const event of ['pagehide','blur','orientationchange'])window.addEventListener(event,resetMotion);
document.addEventListener('visibilitychange',resetMotion);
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
 if(cell){if(ghost)place(i,+cell.dataset.i,true);else tap(+cell.dataset.i)}
};
board.onlostpointercapture=board.onpointercancel=e=>{if(drag?.id===e.pointerId){drag.ghost?.remove();drag=null}};
$('undo').onclick=()=>{if(previous){s=JSON.parse(previous);previous=null;commit()}};
$('sell').onclick=()=>{remember();s.coins+=level(s.b[sel]);s.b[sel]=-1;commit()};
$('store').onclick=()=>{if(s.bag.length>=capacity())return toast('库房已满');remember();s.bag.push(s.b[sel]);s.b[sel]=-1;commit()};
function show(title,html){
 $('content').innerHTML='<h2>'+title+'</h2>'+html;
 if(!$('modal').open)$('modal').showModal();
 $('modal').scrollTop=0;
}
const treasures=[
 ['✂','金剪刀',5,'将二级以上普通物品拆成两个低一级物品。需一个空格，不能拆药方。'],
 ['◈','如意玉',8,'代替一件相同物品，把一至五级物品合成升一级。'],
 ['⌛','时光沙漏',4,'为冷却中的花树或御膳盘减少 10 分钟，最多减至就绪。'],
 ['●','体力丹',3,'恢复 30 体力，最多至 60 点。'],
 ['袋','乾坤袋',6,'随机送三件二至三级基础路线材料到棋盘。需三个空格。'],
 ['升','升级符',25,'将可合成物品直接提升一级，最高可将八级升到九级。'],
 ['⚿','解封钥匙',9,'揭开一格帘幕，原物品保留在原位。'],
 ['双','双倍符',12,'60 秒内手动取物一次得两件相同物品，只扣一次消耗。需两个空位，不能叠加。'],
 ['银','白银宝匣',5,'随机获得 40 至 100 银。'],
 ['令','御赐令牌',16,'免交材料完成一份普通委托，领取正常奖励。不能用于珍品。']
];
function supply(data){
 data.kit??={stock:[1,1,1,1,1,1,1,1,1,1],marks:0,extra:0,temp:[],cook:0,uses:{},until:0,rare:0};
 return data;
}
const kitchen=()=>[[4,30],[6,20],[8,12],[10,8]][s.kit.cook];
const capacity=()=>8+s.kit.extra;
function settle(msg){
 previous=null;commit();$('modal').close();sound(69,74,81);toast(msg);
}
function toolsPanel(){
 const q=s.kit;
 show('随身道具 · '+q.marks+' 印记','<p>初次开启每种赠一件。每单得 1 印记，珍品另有奖励。点道具查看用法及兑换。</p><div class="treasures">'+treasures.map(([glyph,name,price],i)=>'<game-key data-tool="'+i+'"><b>'+glyph+'</b>'+name+' × '+q.stock[i]+'<small>'+price+' 印记兑换</small></game-key>').join('')+'</div>');
 document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>tool(+b.dataset.tool));
}
function tool(t){
 const q=s.kit,[,name,cost,desc]=treasures[t],opts=[];
 const empty=s.b.flatMap((n,i)=>n===-1?[i]:[]);
 const add=(text,run)=>opts.push({text,run});
 const when=(ok,text,run)=>{if(ok)add(text,run)};
 s.b.forEach((n,i)=>{
  const label=(Math.floor(i/7)+1)+'行'+(i%7+1)+'列 · '+names[target(n)];
  if(t===0&&n>=0&&n<70&&n!==42&&level(n)>1&&empty.length)add(label+' → '+names[n-1]+' × 2',()=>{s.b[i]=s.b[empty[0]]=n-1});
  if((t===1||t===5)&&canMerge(n)&&level(n)<=(t===1?5:8))add(label+' → '+names[n+1],()=>{s.b[i]++});
  if(t===6&&n<=-3)add(label,()=>{s.b[i]=target(n)});
  if(t===2&&batches[n]&&!remaining(n))add(label,()=>{
   if(remaining(n))return false;
   s.batch[n].until=Math.max(1,s.batch[n].until-600000);
  });
 });
 if(t===3)when(s.energy<60,'服用体力丹',()=>{if(s.energy>=60)return false;s.energy=Math.min(60,s.energy+30)});
 if(t===4)when(empty.length>=3,'打开乾坤袋',()=>{for(const i of empty.slice(0,3))s.b[i]=paths[Math.floor(Math.random()*5)].start+1+Math.floor(Math.random()*2)});
 if(t===7)when(q.until<=Date.now()&&empty.length>=2,'开启双倍生产',()=>{q.until=Date.now()+60000});
 if(t===8)add('打开白银宝匣',()=>{const n=40+Math.floor(Math.random()*61);s.coins+=n;return '获得 '+n+' 银'});
 if(t===9)s.orders.forEach((items,k)=>add(patrons[k]+' · '+items.map(n=>names[n]).join('、'),()=>k));
 show(name+' × '+q.stock[t],'<p>'+desc+'</p><game-key class="action" id="exchange" '+(q.marks<cost?'disabled':'')+'>花 '+cost+' 印记兑换</game-key><game-key class="action" id="toolBack">返回道具箱</game-key><p>剩余 '+q.marks+' 印记</p>'+
 (q.stock[t]?(opts.length?'<h3>点击下方选项使用一件</h3>'+opts.map(({text},i)=>'<game-key class="line" data-use="'+i+'">'+text+' ›</game-key>').join(''):'<p>当前没有可用目标或空格不足。</p>'):'<p>库存不足，请先兑换。</p>'));
 $('exchange').onclick=()=>{if(q.marks<cost)return;q.marks-=cost;q.stock[t]++;previous=null;commit();tool(t)};
 $('toolBack').onclick=toolsPanel;
 document.querySelectorAll('[data-use]').forEach(b=>b.onclick=()=>{
  if(!b.isConnected||!q.stock[t])return;
  const result=opts[+b.dataset.use].run();
  if(result===false)return tool(t);
  q.stock[t]--;
  if(t===9){$('modal').close();deliver(result,true);return}
  settle(result||name+'已使用');
 });
}
function rarePanel(){
 const q=s.kit,[count,minutes]=kitchen(),fee=[80,220,480][q.cook];
 const rows=[];
 for(const p of paths){
  for(let n=p.start+p.size-1;n>=p.start+Math.min(4,p.size-2);n--){
   if(n===42)continue;
   const {ok,slots,xp,silver}=inspect([n]);
   rows.push({n,ok,slots,xp:Math.min(500,xp),silver:Math.ceil(silver*1.5),marks:level(n)});
  }
 }
 rows.sort((a,b)=>Number(b.ok)-Number(a.ok));
 show('珍品委托 · '+q.rare+' 单','<p>可重复交付棋盘或库房中的珍品。每单另赠一件轮换道具，本单赠「'+treasures[q.rare%10][1]+'」。</p><h3>御膳盘 '+(q.cook+1)+' 级 · '+count+' 份 / '+minutes+' 分钟</h3>'+
 (fee?'<game-key class="action" id="cook" '+(s.coins<fee?'disabled':'')+'>花 '+fee+' 银升级并补满</game-key>':'已满级')+
 rows.map(({n,ok,xp,silver,marks},i)=>'<game-key data-rare="'+i+'" class="line task" '+(ok?'':'disabled')+'><span>'+icon(n)+names[n]+' · '+level(n)+'级<small>银 '+silver+' · 经验 '+xp+' · 印记 '+marks+'</small></span><span>'+(ok?'交付':'缺少')+'</span></game-key>').join(''));
 if(fee)$('cook').onclick=()=>{if(s.coins<fee)return;s.coins-=fee;q.cook++;s.batch[70]={left:kitchen()[0],until:0};previous=null;commit();rarePanel()};
 document.querySelectorAll('[data-rare]').forEach(b=>b.onclick=()=>{
  const row=rows[+b.dataset.rare];if(!row.ok||!b.isConnected)return;
  const {i,j}=row.slots[0];if(i==null)s.bag.splice(j,1);else s.b[i]=-1;
  s.coins+=row.silver;s.xp=Math.min(cap,s.xp+row.xp);s.done++;q.marks+=row.marks;
  const gift=q.rare++%10;q.stock[gift]++;settle('珍品交付 · 获得'+treasures[gift][1]);
 });
}
function warehouse(){
 const q=s.kit,fee=60+q.extra*10;
 const row=(list,key)=>'<div class="row">'+list.map((n,i)=>'<game-key data-list="'+key+'" data-pos="'+i+'">'+icon(n)+names[n]+'</game-key>').join('')+'</div>';
 show('内务库 · '+s.bag.length+' / '+capacity(),'<p>点击取回。库房内的物品可直接交付。</p>'+row(s.bag,'bag')+
 (capacity()<32?'<game-key class="action" id="expand" '+(s.coins<fee?'disabled':'')+'>花 '+fee+' 银扩建 4 格</game-key>':'已扩至上限')+
 '<h3>临时寄存 · '+q.temp.length+' / 4</h3><p>跨设备保留，取回后才能交付。</p>'+row(q.temp,'temp')+
 (sel>=0&&s.b[sel]>=0&&s.b[sel]<70&&q.temp.length<4?'<game-key class="action" id="park">寄存'+names[s.b[sel]]+'</game-key>':'<p>先在棋盘选中物品，再进入库房寄存。</p>'));
 if($('expand'))$('expand').onclick=()=>{if(s.coins<fee||capacity()>=32)return;s.coins-=fee;q.extra+=4;previous=null;commit();warehouse()};
 if($('park'))$('park').onclick=()=>{remember();q.temp.push(s.b[sel]);s.b[sel]=-1;commit();$('modal').close()};
 document.querySelectorAll('[data-list]').forEach(b=>b.onclick=()=>{
  const i=s.b.indexOf(-1);if(i<0){b.textContent='盘面已满';return}
  remember();s.b[i]=(b.dataset.list==='bag'?s.bag:q.temp).splice(+b.dataset.pos,1)[0];commit(i);$('modal').close();
 });
}

$('bag').onclick=warehouse;
$('rare').onclick=rarePanel;
$('pouch').onclick=toolsPanel;
function catalog(first=0){
 show('百物谱 · '+s.seen.length+' / 70','<p>两件同级合成下一件，灰色为尚未收集。点格子查看来源。</p>'+paths.map((_,i)=>{
  const g=(first+i)%paths.length,path=paths[g];
  return '<h3>'+path.title+' · '+names[path.tool]+' '+(path.tool===71?'自动落花':path.tool===70?'每轮'+kitchen()[0]+'份':path.rate+'%')+'</h3><div class="row levels">'+Array.from({length:path.size},(_,k)=>{
   const n=path.start+k;return '<game-key data-level="'+n+'" style="'+(s.seen.includes(n)?'':'filter:grayscale(1)')+'">'+(k+1)+'级'+icon(n)+names[n]+'</game-key>';
  }).join('')+'</div>';
 }).join(''));
}
$('content').addEventListener('click',e=>{
 const el=e.target.closest('[data-level]');
 if(!el)return;
 const n=+el.dataset.level,p=paths[route(n)];
 const info={42:'药碾 → 五级药方 → 点击产丸',70:'每轮 '+kitchen()[0]+' 份，冷却 '+kitchen()[1]+' 分钟',71:'自动落在十字空位，每轮八朵，冷却 5 分钟'};
 show(names[n]+' · '+level(n)+' 级','<div class="row">'+icon(n)+'</div><p>来自'+names[p.tool]+' · '+(info[p.tool]||p.rate+'%')+'</p><p>盘上 '+s.b.filter(x=>x===n).length+' 件 · '+(canMerge(n)?'合成 → '+names[n+1]:n===42?'点击消耗体力产丸':'已达最高级')+'</p><game-key class="action" id="again">返回图鉴</game-key>');
 $('again').onclick=()=>catalog(route(n));
});
$('book').onclick=()=>catalog(route(s.b[sel])<0?0:route(s.b[sel]));
document.querySelectorAll('.audio').forEach(b=>b.onclick=()=>settings(show));
$('energy').onclick=$('gift').onclick=()=>{
 const day=new Date(Date.now()+28800000).toISOString().slice(0,10);
 show('每日俸禄','<p>每日一次，领取 15 银两并补满体力。体力上限 60，每 4 秒恢复 1 点，离线也能恢复。</p><game-key class="action" id="claim">领取俸禄</game-key>');
 if(day===s.gift){$('claim').disabled=true;$('claim').textContent='今日已领取'}
 $('claim').onclick=()=>{previous=null;s.energy=60;s.coins+=15;s.gift=day;commit();$('modal').close();toast('俸禄已领取')};
};
const map=mountMap(repair),main=document.querySelector('main');
function drawMap(){
 const lv=grade();
 $('grade').textContent='苑 '+lv+' 级';
 $('money').textContent='银 '+s.coins;
 $('night').textContent=s.night?'日景':'夜景';
 $('land').classList.toggle('night',s.night);
 $('land').innerHTML=mist(opened)+sites.map(([name,x,y,cost],i)=>{
  const built=i in s.built,locked=!opened(i);
  return '<game-key data-site="'+i+'" class="'+(locked?'fog':built?'built':'fix')+'" style="left:'+x+'%;top:'+y+'%">'+name+'<small>'+(locked?gates[i]+' 级开放':built?decorIcon(s.built[i])+sites[i][6]:'修缮 · 银 '+cost)+'</small></game-key>';
 }).join('');
 $('story').textContent=available()?'剧情 ✦':'剧情';
 $('hint').textContent=s.done===0?'拖动看宫苑 · 合成赚银两':lv===100?'十处宫苑已开放':'还需 '+(threshold(lv+1)-s.xp)+' 经验升至 '+(lv+1)+' 级';
}
$('play').onclick=()=>{$('world').hidden=true;main.hidden=false;window.scrollTo(0,0);doors()};
$('home').onclick=$('visit').onclick=()=>{resetMotion();main.hidden=true;$('world').hidden=false;drawMap();map.refresh()};
$('power').onclick=$('gift').onclick;
$('night').onclick=()=>{s.night=!s.night;previous=null;save();render()};
$('atlas').onclick=()=>{
 show('春庭宫苑','<p>已修缮 '+Object.keys(s.built).length+' / 10 · 完成委托提升苑级，点击地名定位。</p>'+sites.map(([name],i)=>'<game-key class="line">'+name+'<span>'+(i in s.built?sites[i][6]:opened(i)?'待修缮':gates[i]+' 级开放')+' ›</span></game-key>').join(''));
 document.querySelectorAll('.line').forEach((b,i)=>b.onclick=()=>{$('modal').close();map.focus(i);if(i in s.built)venue(i)});
};
function replace(k){
 const prior=s.orders[k];
 for(let j=0;j<10;j++){
  const next=request(k,grade(),paths);
  if(String(prior)!==String(next)){s.orders[k]=next;return}
 }
 s.orders[k]=prior[0]===1?[39]:[1];
}
function bonus(k){
 const e=s.estate;
 return {silver:e.left&&e.tune==='silver'?2:1,xp:e.left&&e.tune==='xp'?1.5:1,friend:e.friend===k};
}
function perks(){
 const e=s.estate;
 return [e.left?(e.tune==='silver'?'双倍银':'经验加半')+'余 '+e.left+' 单':'',e.friend!=null?'邀约 '+patrons[e.friend]:''].filter(Boolean).join(' · ');
}
function venue(i,message=''){
 if(!(i in s.built))return;
 const e=s.estate,site=sites[i],wait=Math.max(0,(e.next[i]||0)-s.done);
 const choices=options(i,s,{names,patrons,inspect,remaining});
 const ready=choices.map(({cost=[],out,block})=>{
  const materials=inspect(cost);
  const space=out==null||s.b.includes(-1)||materials.slots.some(slot=>slot?.i!=null);
  const reason=block||(!materials.ok?'缺材料':!space?'棋盘已满':wait?'待刷新':'');
  return {materials,reason};
 });
 show(site[0]+' · '+site[6],
  '<div class="estate"><p>陈设 · '+decorNames[s.built[i]]+'　'+(i===8?'合成 '+e.merges+' 次':wait?'再交付 '+wait+' 单刷新':'使用后交付 '+(i===9?5:3)+' 单刷新')+'</p>'+
  '<p>'+descriptions[i]+'</p>'+(message?'<p class="receipt" role="status">'+message+'</p>':'')+
  (perks()?'<p>'+perks()+'</p>':'')+
  (choices.length?'':'<p>所有委托材料都已备齐。</p>')+
  choices.map(({text,cost=[],out},j)=>{
   const {materials,reason}=ready[j];
   return '<game-key class="line task" data-task="'+j+'" '+(reason?'disabled':'')+'><span>'+text+
    (cost.length?'<small>消耗 '+cost.map((n,k)=>names[n]+(materials.slots[k]?' ✓':'')).join('、')+'</small>':'')+
    '</span><span>'+(out!=null?icon(out):'')+(reason||'办理 ›')+'</span></game-key>';
  }).join('')+
  '<game-key class="action" id="work">前往合成</game-key><game-key class="action" id="records">'+(i===9?'八类御档':'查看图鉴')+'</game-key></div>');
 const memory=[0,2,1,4,6,7,11,14,17,21][i];
 if(s.story>memory){
  const entry=document.createElement('game-key');entry.className='action';entry.textContent='回看章回 · '+(memory+1);
  entry.onclick=()=>openNovel(memory);$('records').after(entry);
 }
 $('work').onclick=()=>{$('modal').close();$('play').click()};
 $('records').onclick=()=>catalog([0,1,2,6,0,7,3,0,1,0][i]);
 document.querySelectorAll('[data-task]').forEach((button,j)=>button.onclick=()=>{
  if(ready[j].reason||!button.isConnected)return;
  const {run,out,text}=choices[j];
  for(const slot of ready[j].materials.slots){
   if(slot.i!=null)s.b[slot.i]=-1;else s.bag[slot.j]=-1;
  }
  s.bag=s.bag.filter(n=>n!==-1);
  if(out!=null)s.b[s.b.indexOf(-1)]=out;
  run?.({replace});
  if(i!==8)e.next[i]=s.done+(i===9?5:3);
  previous=null;commit();
  if(i===4)sound(...(e.tune==='xp'?[62,66,69,74,78,81]:[81,78,74,69,71,74]));
  else sound(66,69,74);
  venue(i,'已完成 · '+text+(out==null?'':'，已放入棋盘'));
 });
}


function repair(i){
 if(i in s.built)return venue(i);
 const [name,,,cost,a,b,use]=sites[i];
 const locked=!opened(i);
 show(name,'<p>修缮后开放「'+use+'」。'+descriptions[i]+'</p>'+(locked?'<p>苑 '+gates[i]+' 级开放，还需 '+(threshold(gates[i])-s.xp)+' 经验。</p>':

 '<p>现银 '+s.coins+' · 修缮花费 '+cost+' 银，恢复至多 20 体力。</p><p>'+(s.coins<cost?'还差 '+(cost-s.coins)+' 银，合成并交付委托可赚取白银。':'点击一件陈设，扣银并完成修缮。')+'</p><div class="row">'+[a,b].map(n=>'<game-key data-decor="'+n+'" '+(s.coins<cost?'disabled':'')+'>'+decorIcon(n)+decorNames[n]+'</game-key>').join('')+'</div>'));
 document.querySelectorAll('[data-decor]').forEach(el=>el.onclick=()=>{
  if(i in s.built||!opened(i)||s.coins<cost)return;
  previous=null;s.coins-=cost;sound(62,69,74);s.built[i]=+el.dataset.decor;s.energy=Math.min(60,s.energy+20);
  commit();$('modal').close();toast(name+'已修缮 · 点击进入'+use);
 });
}
$('story').onclick=()=>openNovel();
async function openNovel(start){
 try{
  const {theatre}=await import('./theatre.mjs?v=16');
  theatre({state:s,start,show,store:()=>{previous=null;save()},level:grade,gates:storyGates,price,unlock:i=>{
   if(i!==s.story||!available())return false;
   previous=null;s.coins-=price(i);s.story++;commit();return true;
  }});
 }catch(error){console.error(error);toast('剧情加载失败，请重试')}
};
$('play').disabled=false;$('play').textContent='合成';
$('help').onclick=()=>show('织造司手札','<p>一、点击闪电器具取物。药碾产药材，每张五级药方可点击产丸 32 次，每次消耗 1 体力。梳妆匣产玉梳或滚轮，裁缝车产花帕或鞋。御膳盘在珍品页升级，初始 4 份冷却 30 分钟，满级 10 份冷却 8 分钟。花树在上下左右空位自动落花，每轮 8 朵，冷却 5 分钟。两者不耗体力。详见图鉴。拖动器具可以换位置。</p><p>二、拖动两件相同物品重叠，或依次点选它们。帘下物品不能移动。将同款同级物品移入帘下，即可揭帘合成并开放该格。停顿约两秒会提示一对。</p><p>三、左右滑动查看八位来客。绿色对勾表示棋盘或库房已有物品，全部集齐后点击交付。点击上方等级查看升级进度和建筑开放条件。银两仅用于本游戏。</p><p>四、选中物品可入库或出售。撤回只保留最近一步，道具使用和兑换、珍品交付、升级、修缮和领俸不可撤回。</p><p>登录后使用站内云存档。游客进度仅保存在本机。</p>');
render();status();setInterval(replenish,1000);setInterval(hintPair,2050);setInterval(grow,1250);
