// Public table events only. Repeated sync packets and seat recovery stay silent.
const mj=document.body.classList.contains('mj')
const storage=mj?'pet234:mahjong:sound:1':'pet234:ddz:sound:1'
const tracks=mj?{table:'bamboo',pick:'slide',slap:'drop',wash:'wash'}:{table:'courtyard',pick:'slide',slap:'drop',blast:'blast',fly:'fly'}
const folder=new URL(mj?'../mahjong/':'./',import.meta.url)
const enabled={music:true,effects:true,reader:false}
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
 const volume=enabled.music ? (mj ? .20 : .26) : 0
 music.gain.setTargetAtTime(volume,ctx.currentTime,.04)
 fx.gain.value=enabled.effects?1:0
 if(enabled.music&&samples.table&&!loop){
  loop=ctx.createBufferSource()
  loop.buffer=samples.table
  loop.loop=true
  loop.loopStart=0
  loop.loopEnd=loop.buffer.duration
  loop.connect(music);loop.start()
 }
}
function load(name){
 if(jobs[name])return
 jobs[name]=fetch(new URL(tracks[name]+'.mp3',folder)).then(r=>{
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
  if(enabled.effects)for(const n of Object.keys(tracks))if(n!=='table')load(n)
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
export function pick(on){effect('pick',mj ? .18 : .27,on?1.12:.95)}
function deal(){
 if(mj){effect('wash',.54);return}
 for(let i=0;i<6;i++)effect('pick',.21,1+(i%3)*.065,i*.082)
 effect('slap',.38,1,.54)
}
function tileSound(prev,s){
 const i=prev.turn
 const from=prev.record?.[i]?.length||0
 const verb=s.log.at(-1)?.text.slice(prev.players[i].name.length+1)||''
 if(s.record?.[i]?.length>from)effect('slap',.53,.94+Math.random()*.11)
 else if(verb.startsWith('过'))effect('pick',.12,.91)
 else if(/^(吃|碰|杠|补杠|暗杠)/.test(verb)){
  effect('pick',.49,.9)
  effect('slap',.46,1.09,.18)
  if(verb.includes('杠'))effect('slap',.39,.84,.32)
 }
 if(s.phase==='finished')effect('wash',.52,s.winner===s.you?1.14:.84,.15)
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
 if(mj){tileSound(prev,s);return}
 if(prev.landlord==null){
  if(s.landlord==null&&prev.hand.join()!==s.hand.join()){deal();return}
  const up=s.bid>prev.bid
  effect('pick',.28,up?1.15:.86)
  read(up?['','一分','两分','三分'][s.bid]:'不叫')
  if(s.landlord!=null)effect('slap',.46,.82,.24)
 }else if(s.leader===prev.turn&&s.trick.length){
  effect('slap',.61,s.trick.length>2 ? .88 : 1.03)
  if(s.kind==='炸弹'||s.kind==='王炸')effect('blast',.41,.91,.05)
  else if(s.kind.startsWith('飞机'))effect('fly',.24,1,.04)
  else if(['连对','顺子'].includes(s.kind)){
   for(let i=0;i<4;i++)effect('pick',.19,.98+i*.06,.067*i)
  }
  const left=s.players[prev.turn].count
  read(callout(s)+(left===1?'，还剩一张':left===2?'，还剩两张':''))
 }else if(prev.turn!==s.turn){
  effect('pick',.16,.84);read('不出')
 }
 if(s.phase==='finished'){
  effect('pick',.34,.91,.34)
  effect('slap',.31,.75,.52)
  read((s.spring?s.spring+'，':'')+(s.winner===s.landlord?'地主胜':'农民胜'),650)
 }
}
export function initSound(key){
 const names={music:'音乐',effects:'音效',reader:'报牌'}
 for(const [id,name] of Object.entries(names)){
  if(mj&&id==='reader')continue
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
