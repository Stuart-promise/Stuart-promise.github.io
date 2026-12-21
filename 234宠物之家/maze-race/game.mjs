const $=id=>document.getElementById(id),ctx=$('maze').getContext('2d');
const N=19,end=(N-1)*N-2,begin=N+1,step=720/N,dirs=[-N,-1,N,1];
let grid,pos,round,active=false,start=0,finish=null,loop,bot,path,holds=new Map(),early=[];
const center=p=>[(p%N+.5)*step,(Math.floor(p/N)+.5)*step];
function draw(){
 ctx.fillStyle='#173a37';ctx.fillRect(0,0,720,720);
 grid.forEach((wall,p)=>{
  if(wall)return;const [x,y]=center(p);ctx.fillStyle='#f6edda';ctx.fillRect(x-step/2-.6,y-step/2-.6,step+1.2,step+1.2);
 });
 const [x,y]=center(end);ctx.fillStyle='#c1362e';ctx.fillRect(x-10,y-14,3,29);
 ctx.beginPath();ctx.moveTo(x-8,y-14);ctx.lineTo(x+15,y-6);ctx.lineTo(x-8,y);ctx.fill();
 pos.forEach((p,i)=>{
  const [x,y]=center(p);ctx.beginPath();ctx.arc(x+(pos[0]===pos[1]?(i?8:-8):0),y,pos[0]===pos[1]?10:15,0,7);
  ctx.fillStyle=i?'#d95819':'#1466bb';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='white';ctx.stroke();
  ctx.fillStyle='white';ctx.textAlign='center';ctx.font='bold 16px sans-serif';ctx.fillText(i+1,x,y+5);
 });
}
function build(seed){
 stop();early=[];round=seed;pos=[begin,begin];grid=[];finish=null;start=0;
 ROT.RNG.setSeed(seed);
 new ROT.Map.DividedMaze(N,N).create((x,y,v)=>grid[y*N+x]=v);
 const queue=[end];path={[end]:end};
 for(const p of queue)for(const d of dirs)if(grid[p+d]===0&&path[p+d]===undefined){path[p+d]=p;queue.push(p+d)}
 draw();
}
function stop(){
 clearInterval(loop);clearInterval(bot);clearKeys();active=false;$('countdown').hidden=true;
}
function stage(){
 const online=arena.mode==='online';early=[];build(1+crypto.getRandomValues(new Uint32Array(1))[0]%2000000000);
 $('status').textContent=online?'等待双方入座':'准备好了吗？';
 $('da-restart').textContent=online?'再赛一局':'开始竞速';$('da-restart').disabled=online;
 $('keys').textContent=arena.mode==='local'?'蓝方 WASD · 橙方方向键':'方向键 / WASD 或长按按钮移动';
 controls();
}
function launch(){
 stop();let when=performance.now()+3000;
 $('da-restart').disabled=arena.mode==='online';
 $('da-restart').textContent='重新竞速';
 function tick(){
  const now=performance.now();
  if(now<when){$('countdown').hidden=false;$('countdown').textContent=Math.ceil((when-now)/1000);return}
  if(!active){
   $('countdown').hidden=true;active=true;start=when;
   for(const d of early)move(1-arena.seat,d,true);early=[];
   if(arena.mode==='cpu')bot=setInterval(()=>move(1,path[pos[1]]-pos[1]),410);
  }
  $('status').textContent=(arena.mode==='local'?'蓝方 vs 橙方':arena.mode==='online'&&arena.seat?'你是橙方':'你是蓝方')+' · '+((now-start)/1000).toFixed(1)+' 秒';
 }
 loop=setInterval(tick,50);tick();
}
function win(i,ms){
 finish=i;pos[i]=end;stop();draw();
 $('status').textContent=(i?'橙方':'蓝方')+'获胜 · '+(ms/1000).toFixed(2)+' 秒';
 $('da-restart').textContent='再赛一局';$('da-restart').disabled=false;
}
function move(i,d,remote=false){
 if(!active||!dirs.includes(d)||grid[pos[i]+d]!==0||pos[i]===end)return;
 pos[i]+=d;draw();
 if(!remote&&arena.isOnlinePlaying())arena.send({type:'step',round,d});
 if(pos[i]===end&&(!arena.isOnlinePlaying()||!arena.seat)){
  const ms=Math.round(performance.now()-start);
  if(arena.isOnlinePlaying())arena.send({type:'won',round,i,ms});win(i,ms);
 }
}
function controls(){
 $('pads').replaceChildren();
 for(const i of arena.mode==='local'?[0,1]:[arena.mode==='online'?arena.seat:0]){
  const pad=document.createElement('div');pad.className='pad'+(i?' orange':'');
  dirs.forEach((d,k)=>{
   const b=document.createElement('game-key');b.textContent='↑←↓→'[k];b.setAttribute('aria-label',(i?'橙方':'蓝方')+'上下左右'[ [0,2,1,3][k] ]);
   b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);hold('p'+e.pointerId,i,d)};
   b.onpointerup=b.onlostpointercapture=b.onpointercancel=e=>release('p'+e.pointerId);
   b.onclick=e=>{if(!e.detail)move(i,d)};pad.append(b);
  });$('pads').append(pad);
 }
}
function hold(id,i,d){
 if(!active||holds.has(id))return;
 holds.set(id,setInterval(()=>move(i,d),135));move(i,d);
}
function release(id){clearInterval(holds.get(id));holds.delete(id)}
function clearKeys(){for(const id of holds.keys())release(id)}
window.addEventListener('blur',clearKeys);
window.addEventListener('keydown',e=>{
 if(!active||e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,select,textarea'))return;
 const k=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight'].indexOf(e.code);
 if(k<0)return;e.preventDefault();if(!e.repeat)hold(e.code,arena.mode==='local'?+(k>3):arena.mode==='online'?arena.seat:0,dirs[k%4]);
});
window.addEventListener('keyup',e=>release(e.code));
function paired(){
 controls();$('da-restart').disabled=true;arena.setNote('双方同时出发，先到红旗获胜。');
 if(arena.seat===0){build(1+crypto.getRandomValues(new Uint32Array(1))[0]%2000000000);arena.send({type:'track',round})}
}
const arena=DuoArena.init({game:'maze-race',rules:'234-maze-race-v1-',onReset:stage,onPaired:paired,
 onDisconnected:()=>{stop();$('status').textContent='对局已结束';$('da-restart').disabled=true},
 onPeerData:d=>{
  if(!arena.isOnlinePlaying()||!d)return;
  if(d.type==='track'&&arena.seat===1&&Number.isInteger(d.round)&&d.round>0&&d.round<=2000000000){
   build(d.round);$('da-restart').disabled=true;arena.send({type:'ready',round});return;
  }
  if(d.round!==round)return;
  if(d.type==='ready'&&!arena.seat&&!active&&finish===null){arena.send({type:'go',round});launch()}
  if(d.type==='go'&&arena.seat&&!active&&finish===null)launch();
  if(d.type==='step'){if(!active&&finish===null&&early.length<4)early.push(d.d);else move(1-arena.seat,d.d,true)}
  if(d.type==='won'&&arena.seat&&active&&[0,1].includes(d.i)&&Number.isFinite(d.ms))win(d.i,d.ms);
  if(d.type==='again'&&!arena.seat&&finish!==null)paired();
 }});
$('da-restart').onclick=()=>{
 if(!arena.isOnlinePlaying()){if(arena.mode!=='online'){if(finish!==null||active||!$('countdown').hidden)stage();launch()}return}
 if(finish===null)return;$('da-restart').disabled=true;
 if(arena.seat)arena.send({type:'again',round});else paired();
};
