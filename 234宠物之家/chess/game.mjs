import {Chess} from './engine.mjs';
const $=id=>document.getElementById(id);
const names={p:'兵',n:'马',b:'象',r:'车',k:'王',q:'后'};
const paths={
 p:'M15 34 Q16 29 20 25 A7 7 0 1 1 28 25 Q32 29 33 34Z',
 r:'M14 34L15 20 10 15V7H16V12H21V7H27V12H32V7H38V15L33 20 34 34Z M15 20H33',
 n:'M12 34Q15 29 23 22L18 21 12 26 7 22 15 11 21 9 20 4 27 8 Q39 12 36 34Z M17 15h2 M29 14Q35 18 33 28',
 b:'M13 34L19 28Q8 21 24 7Q40 21 29 28L35 34Z M19 28H29 M18 14L24 21 M24 7V4',
 q:'M14 34L9 14 18 21 24 9 30 21 39 14 34 34Z M14 28H34 M8 12h2 M23 7h2 M38 12h2',
 k:'M24 3V14M19 7H29 M14 34L15 29Q3 14 18 15L24 18 30 15Q45 14 33 29L34 34Z M15 29H33 M24 18V29'
};
function piece(p){
 const white=p.color==='w';
 return '<svg aria-hidden="true" viewBox="0 0 48 48" fill="'+(white?'#fffdf1':'#1c3033')+'" stroke="'+(white?'#29393a':'#bacbc0')+'" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[p.type]+'"/><path d="M12 34H36L39 41H9Z"/></svg>';
}
function paint(el,g,selected,flip,click,last=[]){
 el.replaceChildren();
 const targets=selected?g.moves({square:selected,verbose:true}).map(m=>m.to):[];
 for(let i=0;i<64;i++){
  const j=flip?63-i:i,x=j%8,y=j>>3,s='abcdefgh'[x]+(8-y),p=g.get(s);
  const b=document.createElement('game-key');
  b.className='sq'+((x+y)%2?' dark':'')+(s===selected?' pick':'')+(targets.includes(s)?' target':'')+(last.includes(s)?' last':'')+(p?.type==='k'&&g.turn()===p.color&&g.inCheck()?' danger':'');
  b.dataset.s=s;
  b.setAttribute('aria-label',s+(p?(p.color==='w'?'白':'黑')+names[p.type]:'空格'));
  b.innerHTML=(i%8?'':'<small>'+(8-y)+'</small>')+(i<56?'':'<small class="file">'+s[0]+'</small>')+(p?piece(p):'');
  b.onclick=()=>click(s);el.append(b);
 }
}
const match=new Chess();
let from=null,bot,history=[];
function reset(){
 clearTimeout(bot);$('promotion').close();match.reset();history=[];from=null;render();
}
function render(){
 const turn=match.turn()==='w'?0:1,side=turn?'黑':'白';
 const online=arena.mode==='online',waiting=online&&!arena.isOnlinePlaying();
 $('status').textContent=waiting?'等待双方入座':match.isCheckmate()?(turn?'白':'黑')+'方将死获胜':match.isStalemate()?'无子可动 · 和棋':match.isDraw()?'和棋':(match.inCheck()?'将军！':'')+side+'方走棋'+(online?(turn===arena.seat?' · 轮到你':' · 等待对方'):arena.mode==='cpu'&&turn?' · 电脑思考中':'');
 $('record').textContent=history.length?history.slice(-8).map(m=>m.san).join('  ·  '):'点击棋子查看走法，再点落点行棋';
 const m=history.at(-1);
 paint($('board'),match,from,online&&arena.seat===1,choose,m?[m.from,m.to]:[]);
 $('da-restart').disabled=online&&!arena.isOnlinePlaying();
}
function apply(move,send=false){
 if(match.isGameOver())return;
 let m;try{m=match.move(move)}catch{return}
 if(send&&arena.mode==='online')arena.send({type:'move',n:history.length,from:m.from,to:m.to,promotion:m.promotion});
 history.push(m);from=null;$('promotion').close();render();
 if(arena.mode==='cpu'&&match.turn()==='b'&&!match.isGameOver()){
  bot=setTimeout(()=>{
   let best,score=-Infinity;
   const v={p:1,n:3,b:3,r:5,q:9,k:0};
   for(const a of match.moves({verbose:true})){
    match.move(a);
    const risk=Math.max(0,...match.moves({verbose:true}).map(b=>v[b.captured]||0));
    const value=(a.san.endsWith('#')?100:0)+(v[a.captured]||0)+(v[a.promotion]||0)-risk+Math.random()*.6+(/[de][45]/.test(a.to)?.35:0);
    match.undo();if(value>score){best=a;score=value}
   }
   apply(best);
  },350);
 }
}
function choose(s){
 const t=match.turn()==='w'?0:1;
 if(match.isGameOver()||(arena.mode==='online'&&(!arena.isOnlinePlaying()||arena.seat!==t))||(arena.mode==='cpu'&&t))return;
 if(from&&match.moves({square:from,verbose:true}).some(m=>m.to===s)){
  if(match.get(from).type==='p'&&/[18]$/.test(s))$('promotion').showModal();
  else apply({from,to:s},true);
 }else{from=from!==s&&match.get(s)?.color===match.turn()?s:null;render()}
}
for(const k of 'qrbn'){
 const b=document.createElement('game-key');b.className='da-btn';b.textContent=names[k];
 b.onclick=()=>apply({from,to:from[0]+(match.turn()==='w'?8:1),promotion:k},true);$('promotion').append(b);
}
const arena=DuoArena.init({game:'chess',rules:'234-chess-v1-',defaultMode:/[?&](friend|online|room)=/.test(location.search)?'online':'cpu',
 onReset:reset,onPaired:reset,onDisconnected:render,onPeerData:d=>{
  if(!arena.isOnlinePlaying())return;
  if(d?.type==='restart')reset();
  else if(d?.type==='move'&&d.n===history.length&&(match.turn()==='w'?0:1)!==arena.seat&&typeof d.from==='string'&&typeof d.to==='string')apply({from:d.from,to:d.to,promotion:d.promotion});
 }});
const lessons=[
 ['认识棋盘','棋盘有 8 行 8 列，右下角是浅色格。白方先走，双方轮流走一步。目标是将死对方的王。横向 a 到 h，纵向 1 到 8。先点 e2 的白兵，再点 e4。',new Chess().fen(),'e2e4'],
 ['兵的前进与吃子','白兵向上，黑兵向下。平时直走一格，起步可走两格，不能穿过棋子。吃子要斜走一格。用 e4 兵吃掉 d5 的黑兵。','7k/8/8/3p4/4P3/8/8/4K3 w - - 0 1','e4d5'],
 ['车走直线','车横走或竖走，格数不限，不能穿过其他棋子。落到对方棋子所在格就能吃掉它。用 a1 车吃掉 a6 的兵。','7k/8/p7/8/8/8/8/R3K3 w - - 0 1','a1a6'],
 ['象走斜线','象沿对角线移动，始终停在同一种颜色的格子上。用 c1 象吃掉 g5 的兵。','7k/8/8/6p1/8/8/8/2B1K3 w - - 0 1','c1g5'],
 ['马能跳过棋子','马走 L 形，沿一个方向走两格再拐一格，能越过棋子。把 b1 的马跳到 c3。','7k/8/8/8/8/8/PPP5/1N2K3 w - - 0 1','b1c3'],
 ['后是远程主力','后能像车和象一样沿直线或斜线移动，也不能跳过棋子。用 d1 后吃掉 h5 的兵。','6k1/8/8/7p/8/8/8/3QK3 w - - 0 1','d1h5'],
 ['王与安全格','王每次向任意方向走一格，不能走进对方攻击的格子。黑车控制 d 列，把 e1 的王移到 f2。','3r3k/8/8/8/8/8/8/4K3 w - - 0 1','e1f2'],
 ['解除将军','王正受到攻击叫将军。必须立即移王、挡住进攻或吃掉攻击者。用 c1 象走到 e3，挡住黑车。','4r2k/8/8/8/8/8/8/2B1K3 w - - 0 1','c1e3'],
 ['王车易位','王和对应的车都没动过，中间无子，王当前、经过和到达的格都安全，才能易位。把 e1 王走到 g1，车会自动到 f1。长易位王走向 c1。','4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1','e1g1'],
 ['吃过路兵','黑兵刚从 d7 走到 d5。仅紧接着这一步，旁边的 e5 白兵能走到 d6，吃掉 d5 兵。试试看。','7k/8/8/3pP3/8/8/8/4K3 w - d6 0 2','e5d6'],
 ['兵的升变','兵到达底线必须变成后、车、象或马，已有后也能再选后。走 a7 到 a8，本课自动升为后，实战由你选。','7k/P7/8/8/8/8/8/4K3 w - - 0 1','a7a8'],
 ['将死，赢下第一局','被将军且无解叫将死，无需吃王。没被将军却无合法走法叫逼和。把 g6 的后走到 g7，由 f6 王保护，给黑王最后一将！','7k/8/5KQ1/8/8/8/8/8 w - - 0 1','g6g7']
];
const guide=$('guide'),key='pet234-chess-intro-v1';
let i=0,lessonGame,src,done;
lessons.forEach(([title],n)=>$('chapters').add(new Option((n+1)+' · '+title,n)));
$('chapters').onchange=()=>{i=Number($('chapters').value);lesson()};
function lesson(){
 $('chapters').value=String(i);
 const [title,desc,fen,goal]=lessons[i];src=null;done=false;
 lessonGame=new Chess(fen);$('lesson').textContent='新手训练  '+(i+1)+' / '+lessons.length;
 $('topic').textContent=title;$('explain').textContent=desc;
 $('hint').textContent='点选 '+goal.slice(0,2)+' 的白棋，圆点表示可走位置。';
 $('back').disabled=i===0;$('next').disabled=true;$('next').textContent=i===lessons.length-1?'完成教程':'下一课';
 function play(s){
  if(done)return;
  if(lessonGame.get(s)?.color==='w'){src=s;$('hint').textContent='现在点 '+goal.slice(2)+'。'}
  else if(src+s===goal){
   lessonGame.move({from:src,to:s,promotion:'q'});src=null;done=true;
   $('next').disabled=false;$('hint').textContent=lessonGame.isCheckmate()?'将死！你赢了。':'正确！观察棋子的新位置，然后继续。';
  }else $('hint').textContent='再试试，从 '+goal.slice(0,2)+' 走到 '+goal.slice(2)+'。';
  paint($('practice'),lessonGame,src,false,play);
 }
 paint($('practice'),lessonGame,null,false,play);
}
function review(){i=0;lesson();guide.showModal();$('chapters').focus()}
$('review').onclick=review;$('back').onclick=()=>{i--;lesson()};$('redo').onclick=lesson;
$('next').onclick=()=>{if(++i===lessons.length)guide.close();else lesson()};
$('skip').onclick=()=>guide.close();guide.onclose=()=>{try{localStorage.setItem(key,'1')}catch{}};
let first=true;try{first=!localStorage.getItem(key)}catch{}
if(first&&!/[?&](room|friend|online)=/.test(location.search))review();
