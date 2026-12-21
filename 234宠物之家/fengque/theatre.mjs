import {book,roles,titles} from './plum.mjs?v=16';
import {sound} from './music.mjs?v=16';
const $=id=>document.getElementById(id);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const marks=['梅','锦','雪','玉','烛','诏','冬'];
let timer,auto=false;
function stop(){clearTimeout(timer);auto=false}
$('modal').addEventListener('close',()=>{stop();$('modal').classList.remove('cinema')});
function portrait(who){
 if(who<0)return '';
 return who<8?'<span class="face" style="background-position:'+who%4*100/3+'% '+Math.floor(who/4)*100+'%"></span>':'<span class="seal">'+roles[who][0]+'</span>';
}
function cue(scene,act,line){
 scene.querySelectorAll('.effect').forEach(el=>el.remove());
 if(!line||reduced.matches)return;
 const type=/啪嚓|碎裂的碧玉|茶盏.*摔/.test(line)?'jade':
  /佛珠.*断|珠子.*滚/.test(line)?'bead':
  act===2&&/梅枝|梅花|冷梅|梅香|红梅|花瓣/.test(line)?'petal':
  /烛火|烛光|火光/.test(line)?'flame':'';
 if(!type)return;
 if(type==='flame'){
  scene.animate([{filter:'brightness(1)'},{filter:'brightness(1.12) sepia(.18)'},{filter:'brightness(.97)'},{filter:'none'}],1500);
  return;
 }
 const width=scene.clientWidth,height=scene.clientHeight;
 for(let i=0;i<12;i++){
  const sprite=document.createElement('span');sprite.className='effect '+type;
  scene.append(sprite);
  const petal=type==='petal',speed=(i%5+2)*.22;
  const frames=Array.from({length:32},(_,index)=>{
   const t=index/31;
   let x,y;
   if(petal){
    x=width*(i/13+.12*t)+12*Math.sin(t*7+i);
    y=height*t;
   }else{
    x=width*(.48+(i%2?1:-1)*speed*.48*t);
    y=height*(.66-speed*t+1.7*t*t);
    if(y>height*.9)y=height*(.9-.13*Math.abs(Math.sin((y/height-.9)*12))*(1-t));
   }
   return {transform:'translate('+x+'px,'+y+'px) rotate('+(t*460+i*23)+'deg)',opacity:Math.min(1,5-5*t)};
  });
  sprite.animate(frames,{duration:petal?3200+i*80:960+i*34,delay:i*(petal?105:15),fill:'both'}).onfinish=()=>sprite.remove();
 }
 if(type==='bead')sound(86,81,78,74);
}


function stage(act){
 return '<div aria-hidden="true" class="scene act'+act+'" style="--cg:url(cg'+Math.floor(act/4)+'.webp);--col:'+act%2*100+'%;--row:'+Math.floor(act%4/2)*100+'%">'+
 ([0,2,6].includes(act)?Array.from({length:16},(_,j)=>'<b style="left:'+j*6.5+'%;animation-delay:-'+j*.67+'s;animation-duration:'+(4+j%5)+'s"></b>').join(''):'')+'</div>';
}
export function theatre({state,show,store,unlock,gates,price,level,start}){
 const s=state,modal=$('modal');
 function menu(){
  stop();modal.classList.remove('cinema');
  show('椒房寒梅录','<p>已解锁 '+s.story+' / '+book.length+'　·　现银 '+s.coins+'</p>'+
   (s.last!=null?'<game-key class="action" id="resume">续读 · '+book[s.last][1]+'</game-key>':'')+
   book.map(([a,name],i)=>{
    const open=i<s.story,locked=i>s.story||level()<gates[i];
    return (a!==book[i-1]?.[0]?'<h3>'+titles[a]+'</h3>':'')+
    '<game-key data-part="'+i+'" class="line" '+(locked?'disabled':'')+'>'+name+'<span>'+
     (open?s.finished[i]?'回顾':s.page[i]?'续读':'阅读':level()<gates[i]?gates[i]+' 级':i>s.story?'待前章':price(i)?'银 '+price(i):'免费')+' ›</span></game-key>';
   }).join(''));
  if($('resume'))$('resume').onclick=()=>read(s.last,s.page[s.last]||0);
  document.querySelectorAll('[data-part]').forEach(b=>b.onclick=()=>choose(+b.dataset.part));
 }
 function choose(i){
  stop();
  if(i<s.story)return read(i,s.finished[i]?0:s.page[i]||0);
  if(i!==s.story||i>=book.length||level()<gates[i])return menu();
  const cost=price(i);
  if(!cost){unlock(i);return read(i,0)}
  modal.classList.remove('cinema');
  show(book[i][1],'<p>'+titles[book[i][0]]+'</p><p>现银 '+s.coins+' · '+(s.coins<cost?'还差 '+(cost-s.coins)+' 银，请先交付委托。':'解锁后可免费回顾。')+'</p><game-key class="action" id="buy" '+(s.coins<cost?'disabled':'')+'>花 '+cost+' 银解锁</game-key><game-key class="action" id="back">目录</game-key>');
  $('back').onclick=menu;
  $('buy').onclick=()=>{if(unlock(i))read(i,0)};
 }
 function read(i,pos){
  if(i>=s.story)return menu();
  const [act,name,frames]=book[i];
  const side=[0,1,1,1,1,1,0,1];
  modal.classList.add('cinema');
  show('椒房寒梅录','<div class="theatre">'+stage(act)+'<div class="caption">'+titles[act].split(' · ')[0]+' · '+name+'</div><section id="dialogue" aria-live="polite"></section><div class="playbar"><game-key id="toc">目录</game-key><game-key id="log">回看</game-key><game-key id="prior">上一句</game-key><game-key id="auto">自动</game-key><game-key id="step">继续</game-key></div></div>');
  function advance(){
   clearTimeout(timer);
   if(pos<frames.length){pos++;paint();return}
   s.finished[i]=true;store();stop();
   if(i+1<book.length&&level()>=gates[i+1])choose(i+1);else menu();
  }
  function paint(){
   clearTimeout(timer);
   s.page[i]=pos;s.last=i;store();
   const [who,line]=frames[pos-1]||[-1,''];
   const scene=$('dialogue');
   const shock=/啪嚓|拍案|放肆|摔碎|断了线|拍在|雷鸣/.test(line);
   const soft=/低声|轻声|低语|喃喃/.test(line);
   const direction=side[who]??who%2;
   scene.className=pos?(who<0?'voiceover':direction?'fromRight':'fromLeft'):'interlude';
   scene.innerHTML=pos?'<div class="bubble '+(soft?'soft':'')+'">'+portrait(who)+'<div><strong>'+(roles[who]||'旁白')+'</strong><small>'+pos+' / '+frames.length+'</small><p>'+line+'</p></div></div>':
    '<div class="actTitle"><small>'+marks[act]+'　·　'+(i+1)+'</small><h3>'+name+'</h3><small>轻触入戏</small></div>';
   cue(modal.querySelector('.scene'),act,line);
   if(shock&&!reduced.matches){
    modal.querySelector('.scene').animate([{transform:'translateX(0)'},{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'translateX(0)'}],230);
    sound(45,38);
   }else if(!pos)sound(62,69,74);else if(who>=0)sound(direction?69:74);
   $('prior').disabled=!pos;
   $('step').textContent=pos===frames.length?(i+1===book.length?'全剧终':'本节完'):'继续 ›';
   $('auto').textContent=auto?'暂停':'自动';
   if(auto&&pos===frames.length){auto=false;$('auto').textContent='自动'}
   else if(auto)timer=setTimeout(()=>{if(modal.open&&!document.hidden&&$('step'))advance();else{stop();if($('auto'))$('auto').textContent='自动'}},Math.max(2700,line.length*235));
  }
  $('toc').onclick=menu;
  $('prior').onclick=()=>{stop();pos=Math.max(0,pos-1);paint()};
  $('step').onclick=advance;
  $('dialogue').onclick=advance;
  $('auto').onclick=()=>{auto=!auto;paint()};
  $('log').onclick=()=>{
   stop();modal.classList.remove('cinema');
   show('对白回看','<game-key id="returnScene" class="action">返回 · '+name+'</game-key>'+frames.slice(0,pos).reverse().map(([r,t])=>'<p><b>'+(roles[r]||'旁白')+'</b>　'+t+'</p>').join(''));
   $('returnScene').onclick=()=>read(i,pos);
  };
  paint();
 }
 if(start!=null&&start<s.story)read(start,0);else menu();
}
