// Public table events only. Repeated sync packets and seat recovery stay silent.
const storage='pet234:ddz:sound:1'
const enabled={music:true,effects:true,reader:true}
try{
 const saved=JSON.parse(localStorage.getItem(storage))
 for(const name in enabled)if(typeof saved?.[name]==='boolean')enabled[name]=saved[name]
}catch{}
const samples={},jobs={},voices=new Set()
let ctx,music,fx,loop,announceTimer,hidden=document.hidden
const visible=()=>!hidden&&!document.hidden
function haltEffects(){
 for(const source of voices)source.stop()
 voices.clear()
}
function update(){
 if(!ctx)return
 if(!enabled.effects)haltEffects()
 const volume=enabled.music ? .32 : 0
 music.gain.setTargetAtTime(volume,ctx.currentTime,.04)
 fx.gain.value=enabled.effects?1:0
 if(enabled.music&&samples.table&&!loop){
  loop=ctx.createBufferSource()
  loop.buffer=samples.table
  loop.loop=true
  loop.loopStart=20
  loop.loopEnd=Math.min(40,loop.buffer.duration)
  loop.connect(music);loop.start()
 }
}
function load(name){
 if(jobs[name])return
 jobs[name]=fetch(new URL(name+'.mp3',import.meta.url)).then(r=>{
  if(!r.ok)throw Error()
  return r.arrayBuffer()
 }).then(data=>ctx.decodeAudioData(data)).then(buffer=>{
  samples[name]=buffer;update()
 }).catch(()=>{delete jobs[name]})
}
function unlock(){
 if(!visible())return
 try{
  if(!ctx){
   const Audio=window.AudioContext||window.webkitAudioContext
   if(!Audio)return
   ctx=new Audio()
   music=ctx.createGain();fx=ctx.createGain()
   music.connect(ctx.destination);fx.connect(ctx.destination)
   update()
  }
  if(ctx.state!=='running')ctx.resume().catch(()=>{})
  if(enabled.effects)for(const n of ['pick','slap','blast','fly'])load(n)
  if(enabled.music)load('table')
 }catch{}
}
function effect(name,volume=.6,rate=1,delay=0){
 if(!enabled.effects||!visible()||!samples[name]||ctx.state!=='running')return
 const source=ctx.createBufferSource(),gain=ctx.createGain()
 source.buffer=samples[name];source.playbackRate.value=rate
 gain.gain.value=volume
 source.connect(gain).connect(fx);voices.add(source)
 source.onended=()=>voices.delete(source)
 source.start(ctx.currentTime+delay)
}
export function pick(on){effect('pick',.35,on?1.45:1.12)}
function deal(){
 for(let i=0;i<10;i++)effect('pick',.36,1.04+(i%4)*.09,i*.063)
 effect('slap',.6,1,.66)
}
function chime(freq,delay=0,length=.18,volume=.085){
 if(!enabled.effects||!visible()||ctx?.state!=='running')return
 const tone=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime+delay
 tone.frequency.value=freq;tone.type='triangle'
 gain.gain.setValueAtTime(.0001,t)
 gain.gain.exponentialRampToValueAtTime(volume,t+.008)
 gain.gain.exponentialRampToValueAtTime(.0001,t+length)
 tone.connect(gain).connect(fx)
 voices.add(tone);tone.onended=()=>voices.delete(tone)
 tone.start(t);tone.stop(t+length)
}
// Read dynamic public card names only with an installed Mandarin voice.
let reader
function localVoice(){
 try{return window.speechSynthesis?.getVoices().find(v=>v.localService&&/^zh[-_](CN|Hans)/i.test(v.lang))}catch{return null}
}
function clearRead(){
 clearTimeout(announceTimer)
 if(reader){window.speechSynthesis?.cancel();reader=null}
}
function read(text,delay=0){
 if(!enabled.reader||!visible()||!text)return
 clearRead()
 announceTimer=setTimeout(()=>{
  try{
   const voice=localVoice()
   if(!voice||!visible()||!enabled.reader)return
   reader=new SpeechSynthesisUtterance(text)
   reader.voice=voice;reader.lang=voice.lang;reader.volume=.8;reader.rate=1.17
   window.speechSynthesis.speak(reader)
  }catch{}
 },delay)
}
function callout(s){
 const r=s.trick[0]
 const rank=r===53?'大王':r===52?'小王':['三','四','五','六','七','八','九','十','勾','圈','凯','尖','二'][Math.floor(r/4)]
 return s.kind==='单张'?rank:s.kind==='对子'?'对'+rank:s.kind==='三张'?'三个'+rank:s.kind
}
export function changed(prev,s){
 if(!prev||!visible()||s.revision!==prev.revision+1||s.paused||prev.paused)return
 if(s.phase==='lobby'){if(prev.phase==='playing'){clearRead();haltEffects()}return}
 if(s.round!==prev.round){clearRead();deal();return}
 if(prev.phase!=='playing')return
 if(prev.landlord==null){
  if(s.landlord==null&&prev.hand.join()!==s.hand.join()){deal();return}
  const up=s.bid>prev.bid
  effect('pick',.55,up?1.35:1)
  chime(up?520+s.bid*100:340,.06)
  read(up?['','一分','两分','三分'][s.bid]:'不叫')
  if(s.landlord!=null)effect('slap',.85,.86,.32)
 }else if(s.leader===prev.turn&&s.trick.length){
  effect('slap',.74,s.trick.length>2 ? .93 : 1.15)
  if(s.kind==='炸弹'||s.kind==='王炸'){
   effect('blast',.88,.93,.09)
   if(s.kind==='王炸')effect('blast',.78,.72,.32)
  }else if(s.kind.startsWith('飞机')){
   effect('fly',.39,1,.04)
  }else if(['连对','顺子'].includes(s.kind)){
   for(let i=0;i<5;i++)effect('pick',.25,.9+i*.18,.05*i)
  }
  const left=s.players[prev.turn].count
  read(callout(s)+(left===1?'，还剩一张':left===2?'，还剩两张':''))
  if(left===1||left===2){chime(920,.35);chime(920,.55)}
 }else if(prev.turn!==s.turn){
  effect('pick',.35,.76);read('不出')
 }
 if(s.phase==='finished'){
  const won=s.scores[s.you]>0
  const tones=won?[523,659,784,1046]:[392,330,262]
  tones.forEach((f,i)=>chime(f,.5+i*.125,.52,.15))
  read((s.spring?s.spring+'，':'')+(s.winner===s.landlord?'地主胜':'农民胜'),650)
 }else if(s.you===s.turn)chime(698,.28,.23,.07)
}
export function initSound(key){
 const names={music:'音乐',effects:'音效',reader:'报牌'}
 for(const [id,name] of Object.entries(names)){
  const k=key('sound',name,()=>{
   enabled[id]=!enabled[id]
   try{localStorage.setItem(storage,JSON.stringify(enabled))}catch{}
   if(id==='reader'&&!enabled.reader)clearRead()
   refresh();unlock();update()
   if(id==='effects')pick(true)
  },72)
  function refresh(){
   const label=name+' '+(enabled[id]?'开':'关')
   k.update({label,ariaLabel:label});k.setAttribute('aria-pressed',String(enabled[id]))
   if(id==='reader')k.hidden=!localVoice()
  }
  refresh()
  if(id==='reader')window.speechSynthesis?.addEventListener?.('voiceschanged',refresh)
 }
 for(const event of ['pointerdown','pointerup','keydown'])document.addEventListener(event,unlock,{capture:true,passive:true})
 function hide(){hidden=true;clearRead();haltEffects();ctx?.suspend().catch(()=>{})}
 function show(){hidden=document.hidden;if(ctx&&visible())unlock()}
 window.addEventListener('pagehide',hide)
 window.addEventListener('pageshow',show)
 document.addEventListener('visibilitychange',()=>document.hidden?hide():show())
}
