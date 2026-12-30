import {changed,initSound,pick} from './audio.mjs?v=score1'
const $=id=>document.getElementById(id);
import {renderMahjong,tile} from '../mahjong/board.mjs?v=faces1'
import {setupZhuan,roomSettings,matchInfo,report} from '../mahjong/zhuan.mjs?v=1'
const mj=document.body.classList.contains('mj')
if(mj)setupZhuan()
const KEY=mj?'pet234:mahjong:resume:v1':'pet234:ddz:resume:v1';
let socket=null,state=null,credentials=null,connection='idle',generation=0,pending=null;
let heartbeat,connectTimeout,retryTimer,actionTimeout,retryDeadline=0,retryCount=0,lastMessage=0,receivedAt=0;
let handKey='',suspended=false,nicknameEdited=false,storeWarning=false;
const element=(tag,className,content)=>{const e=document.createElement(tag);if(className)e.className=className;if(content!==undefined)e.textContent=content;return e;};
const note=text=>{$('notice').textContent=text;};
const codeOf=raw=>String(raw||'').normalize('NFKC').trim().toUpperCase().replace(/^R/,'');
const invited=codeOf(new URL(location.href).searchParams.get('room'));
const me=()=>state?.players?.[state.you];
const live=()=>connection==='online'&&socket?.readyState===WebSocket.OPEN;
const canAct=()=>live()&&!pending&&!!state;
function randomId(){const bytes=crypto.getRandomValues(new Uint8Array(16));return Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');}
let guestKey
function scoreAuth(){
 const token=window.PetAccount?.session?.token
 if(token&&new URL(window.ROOM_SERVER).origin==='https://111.228.4.20')return {accountToken:token}
 const key='pet234:tables:guest:1'
 if(!guestKey){
  try{
   guestKey=localStorage.getItem(key)
   if(!/^[0-9a-f]{32}$/.test(guestKey||'')){
    guestKey=randomId()
    localStorage.setItem(key,guestKey)
   }
  }catch{guestKey=randomId();storeWarning=true}
 }
 return {guestKey}
}
function persist(){try{if(credentials)sessionStorage.setItem(KEY,JSON.stringify(credentials));else sessionStorage.removeItem(KEY);}catch{storeWarning=true;}}
function readSaved(){try{const value=JSON.parse(sessionStorage.getItem(KEY));return value&&/^\d{6}$/.test(value.code)&&typeof value.token==='string'&&value.token.length>=24&&value.token.length<256?{code:value.code,token:value.token,name:String(value.name||'')}:null;}catch{return null;}}
function closeDialog(id){const dialog=$(id);if(typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open');}
function openDialog(id){const dialog=$(id);if(typeof dialog.showModal==='function'){if(!dialog.open)dialog.showModal();}else dialog.setAttribute('open','');}
function clearTimers(){clearInterval(heartbeat);clearTimeout(connectTimeout);clearTimeout(retryTimer);clearTimeout(actionTimeout);}
function stop(message=''){
  ++generation;clearTimers();const old=socket;socket=null;if(old)old.close();
  connection='idle';state=null;credentials=null;pending=null;retryDeadline=0;persist();
  closeDialog('leave-dialog');$('invite-fallback').hidden=true;$('invite-fallback').value='';render();if(message)note(message);
}
function send(packet){if(socket?.readyState!==WebSocket.OPEN)return false;try{socket.send(JSON.stringify(packet));return true;}catch{return false;}}
function reconnect(){
  if(!credentials||suspended)return;
  clearTimeout(retryTimer);
  if(!retryDeadline)retryDeadline=Date.now()+90000;
  if(Date.now()>=retryDeadline){stop('连接未能及时恢复，已退出本页房间。请重新创建或加入房间。');return;}
  connection='reconnecting';pending=null;render();
  if(!navigator.onLine)return;
  retryTimer=setTimeout(()=>connect('resume'),Math.min(5000,800*Math.pow(1.6,retryCount++)));
}
function connect(mode,code){
  if(mode!=='resume'){
    let name=$('nickname').value.normalize('NFKC').trim();if(!name)name='玩家';
    if(Array.from(name).length>16||/[\p{Cc}\p{Cf}]/u.test(name)){note('昵称请使用 1—16 个可见文字。');return;}
    if(mode==='join'&&!/^\d{6}$/.test(codeOf(code))){note('请输入好友分享的 6 位数字房间码。');return;}
    if(!globalThis.crypto?.getRandomValues){note('请使用支持安全随机数的新版浏览器。');return;}
    pending=null;state=null;retryDeadline=0;retryCount=0;note('');credentials=null;persist();
    code=codeOf(code);
    connect.hello={type:'hello',version:1,mode,name,...(mj&&mode==='create'?{rule:$('rule').value,...roomSettings()}:{}),...(mode==='join'?{code}:{})};
  }else if(!credentials)return;
  ++generation;const run=generation;clearTimers();const old=socket;socket=null;if(old)old.close();
  if(mode==='resume'&&!retryDeadline)retryDeadline=Date.now()+90000;
  connection=mode==='resume'?'reconnecting':'connecting';render();
  let url;
  try{
    url=new URL(mj?'/v1/uno/mahjong/ws':'/v1/uno/ddz/ws',window.ROOM_SERVER);
    if(!['https:','http:'].includes(url.protocol)||(location.protocol==='https:'&&url.protocol!=='https:'))throw Error();
    url.protocol=url.protocol==='https:'?'wss:':'ws:';
    socket=new WebSocket(url);
  }catch{stop('房间服务未能加载，请刷新页面后重试。');return;}
  const current=socket;let welcomed=false,firstState=true;
  connectTimeout=setTimeout(()=>{if(run!==generation)return;current.close();if(credentials)reconnect();else stop('连接房间超时，请检查网络后重试。');},12000);
  current.onopen=()=>{
    if(run!==generation)return;lastMessage=Date.now();
    const hello=mode==='resume'?{type:'hello',version:1,mode:'resume',code:credentials.code,token:credentials.token}:connect.hello
    send({...hello,...scoreAuth()});
    heartbeat=setInterval(()=>{
      if(run!==generation)return;
      if(Date.now()-lastMessage>50000){current.close();return;}
      send({type:'ping'});
    },15000);
  };
  current.onmessage=event=>{
    if(run!==generation)return;lastMessage=Date.now();let packet;
    try{packet=JSON.parse(event.data);}catch{current.close();return;}
    if(packet.type==='welcome'){
      if(packet.version!==1||!/^\d{6}$/.test(packet.code)||typeof packet.token!=='string'){stop('房间版本不一致，请刷新页面。');return;}
      credentials={code:packet.code,token:packet.token,name:mode==='resume'?credentials?.name||'玩家':connect.hello.name};persist();welcomed=true;
    }else if(packet.type==='state'){
      if(!welcomed||!Array.isArray(packet.players)||!Array.isArray(packet.hand))return;
      clearTimeout(connectTimeout);connection='online';retryCount=0;retryDeadline=0;
      if(pending&&packet.revision>=pending.revision+1){pending=null;clearTimeout(actionTimeout);}
      if(state?.phase==='playing'&&packet.phase==='lobby')note(packet.log?.at(-1)?.text||'本局已取消，重新准备后可开局。')
      else if(!state||state.phase!==packet.phase)note('')
      if(state?.revision!==packet.revision){
        if(state?.hand.join(',')!==packet.hand.join(',')||state?.phase!==packet.phase)picked.clear()
        hintIndex=0
      }
      if(!mj&&!state&&mode==='join')acceptSeat(packet.code)
      const before=state;state=packet;receivedAt=Date.now();
      if(!firstState)changed(before,packet);firstState=false;
      render();
      if(storeWarning){note('浏览器不允许保存临时座位，当前可正常玩；刷新页面后可能无法恢复。');storeWarning=false;}
    }else if(packet.type==='ack'){
      if(pending?.id===packet.id&&state?.revision>=packet.revision){pending=null;clearTimeout(actionTimeout);render();}
    }else if(packet.type==='error'){
      pending=null;clearTimeout(actionTimeout);note(packet.message||'操作未完成，请稍后重试。');
      if(packet.fatal){stop(packet.message||'房间已结束，请重新加入。');return;}
      render();send({type:'sync'});
    }
  };
  current.onclose=event=>{
    if(run!==generation)return;clearInterval(heartbeat);clearTimeout(connectTimeout);clearTimeout(actionTimeout);pending=null;
    if(event.reason==='connection-replaced'){stop('这个座位已在另一页面恢复，本页已退出连接。');return;}
    if(credentials)reconnect();else stop('房间连接已关闭，请重新创建或加入。');
  };
  current.onerror=()=>{};
}
function action(actionName,extra={}){
  if(!canAct())return;
  const id=randomId();pending={id,revision:state.revision};
  if(!send({type:'action',id,revision:state.revision,action:actionName,...extra})){pending=null;socket?.close();reconnect();return;}
  actionTimeout=setTimeout(()=>{if(!pending||pending.id!==id)return;pending=null;send({type:'sync'});note('正在核对牌局状态，请稍候。');render();},10000);
  render();
}
function invite(){const url=new URL('./',location.href);url.searchParams.set('room',credentials.code);return url.href;}
async function copy(text){
  try{await navigator.clipboard.writeText(text);$('invite-fallback').hidden=true;note(/^\d{6}$/.test(text)?'房间码已复制':'邀请链接已复制');}
  catch{$('invite-fallback').value=text;$('invite-fallback').hidden=false;$('invite-fallback').focus();$('invite-fallback').select();note('自动复制失败，可手动复制下方内容。');}
}
function leave(){
  if(live()&&state)send({type:'action',id:randomId(),revision:state.revision,action:'leave'});
  stop('已退出房间。');const url=new URL(location.href);url.searchParams.delete('room');history.replaceState(null,'',url);
};
async function full(){
  try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else note('这个浏览器暂不支持网页全屏，横屏也可以直接玩。');}
  catch{note('未能进入全屏，可以直接在当前页面继续玩。');}
};
window.addEventListener('offline',()=>{if(socket)socket.close();if(credentials)reconnect();});
window.addEventListener('online',()=>{if(credentials&&!live()&&!suspended){clearTimeout(retryTimer);connect('resume');}});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)return;
  if(live()){if(Date.now()-lastMessage>45000)socket.close();else{send({type:'ping'});send({type:'sync'});}}
  else if(credentials&&!suspended){clearTimeout(retryTimer);connect('resume');}
});
window.addEventListener('pagehide',()=>{suspended=true;clearTimers();socket?.close();});
window.addEventListener('pageshow',event=>{suspended=false;if(event.persisted&&credentials)connect('resume');});

import {createKey} from '../toolbox/tools/keys.mjs'
const picked=new Set()
let hintIndex=0
function key(parent,label,fn,width=80,primary=false){
 const k=createKey({label,width,height:42,variant:primary?'primary':'subtle',accent:'#8b411e'},()=>{note('');fn()})
 const holder=typeof parent==='string'?$(parent):parent
 holder.append(k)
 k.addEventListener('touchend',e=>{if(e.cancelable)e.preventDefault()},{passive:false})
 return k
}
initSound(key)
document.addEventListener('contextmenu',e=>{if(e.target.matches('canvas[role=button]'))e.preventDefault()})
const create=key('create',mj?'创建四人房间':'创建三人房间',()=>connect('create'),'100%',true)
const join=key('join','加入牌桌',()=>connect('join',$('room-input').value),'100%')
key('full','全屏',full,64)
key('share','复制邀请',()=>copy(invite()),88)
key('share','复制房号',()=>copy(credentials.code),88)
key('share','离开',()=>openDialog('leave-dialog'),62)
key('confirm','留下',()=>closeDialog('leave-dialog'))
key('confirm','确认离开',leave,92,true)
const ready=key('actions','准备',()=>action('ready',{ready:!me().ready}),102,true)
const start=key('actions','开始发牌',()=>action('start'),100)
const bids=mj?[]:['不叫','1 分','2 分','3 分'].map((name,bid)=>key('actions',name,()=>action('bid',{bid}),65,bid===3))
const pass=!mj&&key('actions','不出',()=>action('pass'),64)
const suggest=!mj&&key('actions','提示',hint,64)
const clear=!mj&&key('actions','重选',()=>{picked.clear();paintHand()},64)
const play=!mj&&key('actions','出牌',()=>action('play',{cards:[...picked]}),78,true)
$('nickname').oninput=()=>nicknameEdited=true
$('room-input').oninput=()=>{$('room-input').value=codeOf($('room-input').value).replace(/\D/g,'').slice(0,6)}
$('room-input').onkeydown=e=>{if(e.key==='Enter'&&connection==='idle')connect('join',$('room-input').value)}
const rank=i=>i<52?Math.floor(i/4)+3+(i>=48?2:0):i===52?20:30
const face=i=>i<52?'3 4 5 6 7 8 9 10 J Q K A 2'.split(' ')[Math.floor(i/4)]:i===52?'小王':'大王'
function hint(){
 if(!state.hints.length){note('没有能压过的牌，请选择不出。');return}
 picked.clear()
 for(const value of state.hints[hintIndex++%state.hints.length]){
  const id=state.hand.find(i=>rank(i)===value&&!picked.has(i))
  if(id!=null)picked.add(id)
 }
 paintHand()
}
function card(i,interactive=false){
 const el=element('canvas'),suit='♠♥♣♦'[i%4],joker=i>=52
 el.width=132;el.height=188
 const c=el.getContext('2d')
 let down=null
 function draw(){
  const on=interactive&&picked.has(i)
  c.clearRect(0,0,132,188);c.beginPath();c.roundRect(0,0,132,188,14)
  c.fillStyle=down!=null?'#f0cb87':on?'#ffebac':'#fffcf0';c.fill()
  c.fillStyle=i%2?'#c53333':'#182d33';c.textAlign='center';c.textBaseline='middle'
  c.font='bold '+(joker?50:64)+'px system-ui';c.fillText(face(i),66,51)
  c.font='bold 70px serif';c.fillText(joker?'★':suit,66,133)
  if(interactive)el.setAttribute('aria-pressed',String(on))
 }
 el.setAttribute('aria-label',(joker?'':['黑桃','红桃','梅花','方块'][i%4])+face(i))
 if(interactive){
  el.setAttribute('role','button');el.tabIndex=0;el.dataset.card=i
  const toggle=()=>{if(!state?.hand.includes(i))return;picked.has(i)?picked.delete(i):picked.add(i);paintHand();pick(picked.has(i))}
  el.oncontextmenu=e=>e.preventDefault()
  el.onpointerdown=e=>{if(down==null&&!e.button){el.setPointerCapture(e.pointerId);down=e.pointerId;draw()}}
  el.onpointerup=e=>{if(down===e.pointerId){down=null;draw();if(document.elementFromPoint(e.clientX,e.clientY)===el)toggle()}}
  el.onlostpointercapture=el.onpointercancel=e=>{if(down===e.pointerId){down=null;draw()}}
  el.onblur=()=>{down=null;draw()}
  el.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat){down=e.key;draw()}}}
  el.onkeyup=e=>{if(e.key===down){e.preventDefault();down=null;toggle()}}
  el.onclick=e=>{if(e.detail===0)toggle()}
  el.repaint=draw
 }
 draw();return el
}
window.addEventListener('blur',()=>{for(const el of document.querySelectorAll('#hand canvas,.tk-key.is-pressed')){el._kd=null;el.dispatchEvent(new Event('blur'))}})
function paintHand(){
 for(const el of $('hand').children)el.repaint()
 if(!state)return
 $('mine').textContent=picked.size?'已选 '+picked.size+' 张':''
 play.update({disabled:!canAct()||!picked.size||state.turn!==state.you||state.paused})
}
const editSeats=key('seat-tools','调整电脑',()=>openDialog('bot-dialog'),96)
key('bot-close','返回牌桌',()=>closeDialog('bot-dialog'), '100%')
const seatKeys=new Map()
const levels={normal:'中级',hard:'高级',easy:'初级'}
let focusLevel=null
function seats(s){
 const done=s.phase==='finished'
 const host=s.host===s.you&&s.phase!=='playing'
 const available=host&&s.players.some(p=>!p||p.bot)
 $('seat-tools').hidden=!available||!done
 editSeats.update({disabled:!canAct()})
 if(!done&&s.phase==='lobby'&&live()){
  const free=s.players.filter(p=>!p).length
  const waiting=s.players.filter(p=>p?.online&&!p.ready).length
  $('status').textContent=s.players.some(p=>p&&!p.online)?'等待玩家重连':free?'还有 '+free+' 个空位':
   waiting?(!me().ready?'等待你准备':'等待其他玩家准备'):host?'准备完毕，可以发牌':'等待房主发牌'
  if(!mj)$('last').textContent=free?'好友可通过房间码加入':''
 }
 if(!available||!done)closeDialog('bot-dialog')
 const list=$('bot-list')
 list.replaceChildren()
 if(!available)return
 s.players.forEach((p,i)=>{
  if(p&&!p.bot)return
  const add=!p
  const label=add?'添加电脑':'移除电脑'
  const title=(i+1)+' 号位'
  const slot=done?element('div','bot-slot'):$('players').children[i]
  if(done){
   slot.append(element('span','',title+' · '+(p?.name||'空位')))
   list.append(slot)
  }
  if(p?.bot&&levels[p.level]){
   const id='level:'+i
   if(!seatKeys.has(id)){
    seatKeys.set(id,key(slot,'难度',()=>{
     if(!canAct()||state.host!==state.you||state.phase==='playing'||!state.players[i]?.bot)return
     const choices=Object.keys(levels)
     const level=choices[(choices.indexOf(state.players[i].level)+1)%choices.length]
     focusLevel=i
     action('level',{seat:i,level})
    },'100%'))
   }
   const control=seatKeys.get(id)
   slot.append(control)
   const label='难度 '+levels[p.level]+' ↻'
   control.update({label,ariaLabel:title+' 切换难度 当前'+levels[p.level],disabled:!canAct()})
   if(focusLevel===i&&canAct()){
    control.focus({preventScroll:true})
    focusLevel=null
   }
  }
  const id=i+':'+add
  if(!seatKeys.has(id)){
   const k=key(slot,label,()=>{
    if(!canAct()||state.host!==state.you||state.phase==='playing')return
    closeDialog('bot-dialog')
    action('bot',{seat:i,add})
   },'100%',add)
   seatKeys.set(id,k)
  }
  const k=seatKeys.get(id)
  slot.append(k)
  k.update({disabled:!canAct(),ariaLabel:title+' '+label})
 })
}
let lastReport=''
const showRecords=key('records','牌谱',()=>{updateDetails(state);openDialog('ledger')},63)
key('back','返回牌桌',()=>closeDialog('ledger'),'100%')
function points(p,s,i){
 const n=s.scores?.[i]||0
 const delta=s.phase==='finished'?' ('+(n>0?'+':'')+n+')':''
 return (p.points??1000)+' 分'+delta
}
function updateDetails(s){
 const done=s.match&&s.phase==='finished'
 $('ledger-title').textContent=done?(s.match.final?'全场结算':'本局结算')+' · 第 '+s.match.number+' / '+s.match.config.rounds+' 局':'本局出牌'
 const rows=s.players.map((p,i)=>{
  const row=element('section','record-row')
  row.append(element('strong','',p.name+(i===s.you?'（我）':'')+' · '+points(p,s,i)))
  const trail=element('div','record-cards')
  for(const group of s.record?.[i]||[]){
   const block=element('div','run')
   if(mj){
    block.append(tile(group[0]))
    if(group[1]==='taken')block.classList.add('claimed')
   }else block.append(...group.map(id=>card(id)))
   trail.append(block)
  }
  if(!trail.childElementCount)trail.textContent='尚未出牌'
  row.append(trail)
  if(mj&&s.revealed&&!s.match){
   const rest=element('div','record-cards','手牌')
   rest.append(...s.revealed[i].map(t=>tile(t)))
   row.append(rest)
  }
  return row
 })
 if(s.match)rows.unshift(report(s,tile))
 $('details').replaceChildren(...rows)
}
function played(el,s,i){
 const groups=s.record?.[i]||[]
 if(!groups.length)return
 const history=element('div','trail')
 history.setAttribute('aria-label','已出牌')
 for(const id of groups.flat()){
  const chip=element('span',id%2?'red':'',id>51?(id===53?'大':'小'):face(id))
  chip.title=id>51?face(id):'♠♥♣♦'[id%4]+face(id)
  history.append(chip)
 }
 el.append(history)
}
function render(){
 const idle=connection==='idle'
 $('entry').hidden=!!state;$('room').hidden=!state
 create.update({disabled:!idle});join.update({disabled:!idle})
 if(!state){
  closeDialog('bot-dialog')
  closeDialog('ledger')
  document.body.classList.remove('playing','seated')
  $('hand').replaceChildren();handKey='';picked.clear()
  if(!idle)note(connection==='connecting'?'正在入座…':'正在恢复座位…')
  return
 }
 const s=state,playing=s.phase==='playing',bidding=playing&&s.landlord==null,done=s.phase==='finished',mine=s.turn===s.you
 $('records').hidden=!playing&&!done
 if(s.saveFailed)note('积分保存失败，本局仅显示局分。')
 const summary=s.match&&done
 const caption=summary?'结算':'牌谱'
 showRecords.update({label:caption,ariaLabel:caption})
 if($('ledger').open&&playing&&lastReport)closeDialog('ledger')
 if(!done&&(!$('ledger').open||playing))lastReport=''
 if($('ledger').open){
  if(!playing&&!done){if(!lastReport)closeDialog('ledger')}
  else updateDetails(s)
 }
 document.body.classList.toggle('seated',playing||done)
 document.body.classList.toggle('playing',playing)
 if(mj){
  matchInfo(s)
  renderMahjong({s,points,active:canAct()&&!s.paused,live:live(),action,key,ready,start,picked})
  seats(s)
  if(summary&&lastReport!==s.code+'-'+s.round){
   lastReport=s.code+'-'+s.round
   updateDetails(s)
   openDialog('ledger')
   $('details').scrollTop=0
  }
  return
 }
 const name=i=>s.players[i]?.name||'空位'
 const role=i=>s.landlord==null?'':s.landlord===i?'地主':'农民'
 $('code').textContent='房间 '+s.code
 $('social').hidden=playing||done||!PetAccount.session||s.players.every(Boolean)
 $('players').replaceChildren(...s.players.map((p,i)=>{
  const el=element('div','player'+(s.turn===i?' turn':''))
  el.append(element('b','',(i+1)+' · '+name(i)+(i===s.you?'（我）':'')))
  const detail=!p?'等待入座':!p.online?'断线':playing?
   role(i)+' '+p.count+' 张 · '+points(p,s,i):done?role(i)+' '+points(p,s,i):
   (i===s.host?'房主 · ':'')+(p.ready?'已准备':'未准备')
  el.append(element('span','',detail))
  if(p&&!playing&&!done)el.append(element('small','balance',points(p,s,i)))
  const side=['self','right','left'][(i-s.you+3)%3]
  el.classList.add(side)
  if(playing&&side!=='self'&&!s.record?.[i]?.length){
   const back=element('div','backs')
   back.setAttribute('aria-hidden','true')
   for(let j=0;j<p.count;j++)back.append(element('em'))
   el.append(back)
  }
  if(playing||done)played(el,s,i)
  const play=s.plays?.[i]??(i===s.leader?s.trick:null)
  if(play){
   const out=element('div','out')
   if(!play.length)out.textContent='不出'
   else {
    out.style.setProperty('--cols',Math.min(10,play.length))
    out.append(...play.map(t=>card(t)))
   }
   el.append(out)
  }
  return el
 }))
 seats(s)
 $('bottom').replaceChildren(...(s.bottom||[]).map(i=>card(i)))

 const who=mine?'轮到你':name(s.turn)
 const status=!live()?'正在重连…':s.paused?'有人断线，保留座位 90 秒':done?
  ((s.winner===s.landlord)===(s.you===s.landlord)?'你赢了！':'本局落败 · ')+(s.winner===s.landlord?'地主胜':'农民胜')+' '+s.spring:
  !playing?(s.canStart?'准备完毕，请房主发牌':s.players.every(p=>p?.ready)?'等待房主发牌':'等待三人入座并准备'):
  bidding?who+'叫分 · 当前 '+s.bid+' 分':who+(s.leader==null?'领出':'出牌')+' · '+s.bid+' 分 × '+s.multiplier
 $('status').textContent=status
 $('last').textContent=done?'我的积分 '+points(me(),s,s.you):s.leader!=null?name(s.leader)+' · '+s.kind:playing?s.log.at(-1)?.text:'邀请链接仅发给同桌好友'
 $('history').replaceChildren(...s.log.slice(-4).reverse().map(l=>element('div','',l.text)))
 const label=me().ready?'取消准备':done?'再来一局':'准备'
 ready.hidden=playing;ready.update({label,ariaLabel:label,disabled:!canAct()})
 start.hidden=playing||s.you!==s.host;start.update({disabled:!canAct()||!s.canStart})
 bids.forEach((k,i)=>{k.hidden=!bidding||!mine;k.update({disabled:!canAct()||s.paused||!!i&&i<=s.bid})})
 for(const k of [pass,suggest,clear,play]){
  k.hidden=!playing||bidding||!mine;k.update({disabled:!canAct()||s.paused||k===pass&&s.leader==null})
 }
 $('hand').style.setProperty('--cards',Math.max(1,s.hand.length))
 const signature=s.hand.join(',')
 if(handKey!==signature){handKey=signature;$('hand').replaceChildren(...s.hand.map(i=>card(i,true)))}
 paintHand()
}
async function acceptSeat(code){
 try{
  await PetAccount.ready
  if(!PetAccount.session)return
  const {invites}=await PetAccount.request('/v1/relay-invites/lobby?game=ddz')
  for(const inv of invites)if(codeOf(inv.code)===code){
   await PetAccount.request('/v1/relay-invites/'+encodeURIComponent(inv.id)+'/action',{method:'POST',body:JSON.stringify({type:'accept'})})
  }
 }catch{/* Joining by room code also works without an account. */}
}
if(!mj){
key('social','邀请好友',async()=>{
 const uid=Number($('friend').value)
 if(!uid||!state)return note('请先选择一位好友。')
 try{
  await PetAccount.request('/v1/relay-invites',{method:'POST',body:JSON.stringify({game:'ddz',uid,code:state.code})})
  note('邀请已发送至好友小院')
 }catch(e){note(e.message)}
},96)
$('friend').add(new Option('选择站内好友',''))
PetAccount.ready.then(async()=>{
 if(!PetAccount.session)return
 const {friends}=await PetAccount.request('/v1/social')
 for(const f of friends)$('friend').add(new Option(f.remark||f.nickname,String(f.uid)))
}).catch(()=>{})
}

if(/^\d{6}$/.test(invited)){$('room-input').value=invited;note('已填入房间码，昵称选填。');}
credentials=readSaved();
if(credentials&&/^\d{6}$/.test(invited)&&credentials.code!==invited){credentials=null;persist();}
render();
if(credentials)connect('resume');
window.PetAccount?.ready.then(()=>{if(!nicknameEdited&&connection==='idle')$('nickname').value=Array.from(window.PetAccount.profile?.nickname||window.PetAccount.session?.user?.username||'').slice(0,16).join('');}).catch(()=>{});
