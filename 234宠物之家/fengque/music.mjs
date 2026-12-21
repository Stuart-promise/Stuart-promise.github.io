const tunes={
 garden:[62,66,69,71,74,0,71,69,66,64,62,0,57,62,64,0],
 desk:[69,71,74,76,74,69,66,64,66,69,71,0,69,66,64,0],
 tale:[59,62,66,0,64,62,59,57,54,57,59,62,64,0,59,0],
 scroll:[74,71,69,66,69,0,64,0,62,66,64,62,59,0,62,0]
};
let ctx,beat=0,last='',music=true,effects=true;
try{music=localStorage.fqMusic!=='off';effects=localStorage.fqFx!=='off'}catch{}
function note(midi,volume,length,delay=0){
 if(!ctx||ctx.state!=='running'||document.hidden||!midi)return;
 const t=ctx.currentTime+delay;
 for(const [harmonic,amp] of [[1,1],[2,.22],[3,.08]]){
  const o=ctx.createOscillator(),gain=ctx.createGain();
  o.frequency.value=440*2**((midi-69)/12)*harmonic;
  gain.gain.setValueAtTime(0,t);
  gain.gain.linearRampToValueAtTime(volume*amp,t+.018);
  gain.gain.exponentialRampToValueAtTime(.0001,t+length/harmonic);
  o.connect(gain).connect(ctx.destination);o.start(t);o.stop(t+length);
 }
}
function play(){
 if(!music||!ctx||document.hidden)return;
 const scene=document.querySelector('dialog[open]')?(/第 |椒房寒梅录/.test(document.querySelector('h2')?.textContent)?'tale':'scroll'):document.querySelector('main').hidden?'garden':'desk';
 if(last!==scene){beat=0;last=scene}
 const notes=tunes[scene],n=notes[beat%16];
 if(beat%4===0)note(notes[beat%16]-12,.034,2.3);
 note(n, .028,1.45);
 if(beat%8===2&&n)note(n+12,.009,.8,.2);
 beat++;
}
export function sound(...notes){
 if(effects)notes.forEach((n,i)=>note(n,.048,.35,i*.074));
}
function enable(){
 try{
  if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();setInterval(play,445)}
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 }catch{}
}
for(const evt of ['pointerdown','touchend','keydown','click'])document.addEventListener(evt,enable,true);
document.addEventListener('click',e=>{if(e.target.closest('game-key:not(.cell)'))sound(81)},true);
document.addEventListener('visibilitychange',()=>{if(ctx){if(document.hidden)ctx.suspend();else enable()}});
export function settings(show){
 function draw(){
  show('乐音设置','<p>宫苑、合成、剧情与手札各有曲调。</p><game-key class="action" id="bg">音乐 · '+(music?'开':'关')+'</game-key><game-key class="action" id="fx">音效 · '+(effects?'开':'关')+'</game-key>');
  document.getElementById('bg').onclick=()=>{music=!music;play();save()};
  document.getElementById('fx').onclick=()=>{effects=!effects;sound(74,81);save()};
 }
 function save(){
  try{localStorage.fqMusic=music?'on':'off';localStorage.fqFx=effects?'on':'off'}catch{}
  draw();
 }
 draw();
}
