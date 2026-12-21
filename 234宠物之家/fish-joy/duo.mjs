import {SharedSea} from './duo-board.mjs?v=1';

const A = window.PetAccount, $ = id => document.getElementById(id);
const board = new SharedSea($('pool'));
const panels = ['guest', 'lobby', 'waiting', 'match', 'result'];
const chosen = new URLSearchParams(location.search).get('friend');
const requestedCode = (new URLSearchParams(location.search).get('code') || new URLSearchParams(location.search).get('room') || '').trim();
if (/^[Rr]?[0-9]{6}$/.test(requestedCode)) {
  $('room-code-input').value = requestedCode.toUpperCase().startsWith('R') ? requestedCode.toUpperCase() : 'R' + requestedCode;
}
const api = '/v1/fish-joy';
let room = null, timer, animation, polling = false, epoch = 0, acting = false, firing = false;
let friendsAt = -Infinity, inboxKey = null, nextShot = 0, power = 1, stopped = false;
let art = null;
let actionNoticeUntil = 0;

function notice(text) { $('notice').textContent = text; }
function actionError(text) {
  actionNoticeUntil = performance.now() + 5000;
  notice(text);
}
function connectionNotice(text) {
  if (performance.now() >= actionNoticeUntil) notice(text);
}
function show(id) {
  for (const panel of panels) $(panel).hidden = panel !== id;
  window.FishJoyMusic.setPlaying(id === 'match');
}
function call(path, body) {
  return A.request(api+path, body ? {method:'POST', body:JSON.stringify(body), timeoutMs:5500} : {timeoutMs:5500});
}
function schedule(delay) {
  clearTimeout(timer);
  if (!document.hidden && !stopped) timer = setTimeout(poll, delay);
}
function draw() {
  cancelAnimationFrame(animation);
  if (room?.phase !== 'playing' || document.hidden) return;
  board.paint();
  const seconds = Math.max(0,Math.ceil((room.deadline-board.now())/1000));
  $('clock').textContent = Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  animation = requestAnimationFrame(draw);
}
function loadArt() {
  if (!art) art = board.load().catch(() => { art = null; throw Error('渔场图片加载失败，正在重试。'); });
  return art;
}
function apply(next) {
  if (room?.roomId === next.roomId && room.serverNow > next.serverNow) return;
  const prev = room;
  room = next;
  const phaseChanged = prev?.phase !== next.phase || prev?.roomId !== next.roomId;
  const seat = next.players.findIndex(p => p.uid === next.you);
  if (next.phase === 'invited' || next.phase === 'waiting_code') {
    show('waiting');
    const byCode = next.phase === 'waiting_code';
    $('wait-title').textContent = byCode ? '房间码：' + (next.roomCode || '') : '等待好友进场';
    $('wait-copy').textContent = byCode
      ? '把房间码 ' + (next.roomCode || '') + ' 或邀请链接发给好友，对方加入后立即开渔。'
      : '已邀请' + next.players[1].nickname + '。对方可以在好友小院或双人大厅接受。';
    $('copy-room-link').hidden = !byCode;
    $('cancel-invite').textContent = byCode ? '退出房间' : '取消邀请';
  } else if (next.phase === 'playing') {
    board.setRoom(next);
    if (phaseChanged) {
      power = next.players[seat].power; board.localPower = power;
      $('my-seat').textContent = '我的炮台 · '+(seat+1)+'P';
      $('power').textContent = power;
      show('match');
      draw();
    }
    for (const [i, player] of next.players.entries()) {
      $('name-'+i).textContent = (i+1)+'P · '+player.nickname+(i===seat?'（我）':'');
      $('stat-'+i).textContent = player.coin.toLocaleString('zh-CN')+' 币 · '+player.caught+' 条';
    }
  } else {
    cancelAnimationFrame(animation);
    show('result');
    $('end-title').textContent = next.phase === 'finished' ? '捕鱼结束' : '渔场已关闭';
    $('end-copy').textContent = next.phase === 'finished'
      ? '合计捕获 '+next.players.reduce((sum,p)=>sum+p.caught,0)+' 条。'+next.players.map(p=>p.nickname+'捕获 '+p.caught+' 条，剩余 '+p.coin+' 币').join('；')+'。'
      : ({declined:'好友已婉拒邀请。',left:'已有玩家退出渔场。'}[next.reason] || '这场邀请已经结束。');
  }
}
function reset() {
  epoch++; room = null; cancelAnimationFrame(animation); inboxKey = null; notice(''); show('lobby'); schedule(0);
}
function inviteList(invites) {
  const key = JSON.stringify(invites);
  if (inboxKey === key) return;
  inboxKey = key;
  const target = $('inbox');
  target.replaceChildren();
  if (!invites.length) target.textContent = '暂时没有邀请。';
  for (const invitation of invites) {
    const row = document.createElement('div'); row.className = 'invite-row';
    const from = document.createElement('span'); from.textContent = invitation.from.nickname+' 邀你一起捕鱼'; row.append(from);
    for (const [label,type] of [['接受','accept'],['婉拒','decline']]) {
      const button = document.createElement('game-key'); button.type = 'button'; button.textContent = label;
      button.addEventListener('click',()=>act('/rooms/'+invitation.roomId+'/action',{type},type==='decline'));
      row.append(button);
    }
    target.append(row);
  }
}
async function friends() {
  const {friends} = await A.request('/v1/social',{timeoutMs:5500});
  if (stopped) return;
  const select = $('friend'), selected = select.value || chosen;
  select.replaceChildren(new Option(friends.length?'选择好友':'先去好友小院添加好友',''));
  for (const person of friends) select.add(new Option((person.remark||person.nickname)+' · '+person.uid,person.uid));
  if (selected && friends.some(person=>String(person.uid)===selected)) select.value = selected;
  select.disabled = friends.length === 0;
  $('invite').disabled = !select.value;
  friendsAt = performance.now();
}
async function poll() {
  if (stopped || document.hidden) return;
  if (polling || acting) { schedule(250); return; }
  polling = true;
  const generation = epoch;
  try {
    if (room) {
      if (room.phase === 'finished' || room.phase === 'closed') return;
      const next = await call('/rooms/'+room.roomId);
      if (generation === epoch) { if (next.phase === 'playing') await loadArt(); if (generation === epoch) { apply(next); connectionNotice(''); } }
    } else {
      const lobby = await call('/lobby');
      if (generation !== epoch) return;
      if (lobby.roomId) {
        const next = await call('/rooms/'+lobby.roomId);
        if (next.phase === 'playing') await loadArt();
        if (generation===epoch) apply(next);
      } else {
        show('lobby'); inviteList(lobby.invites);
        if (performance.now()-friendsAt>60000) await friends();
      }
      if (generation===epoch) connectionNotice('');
    }
  } catch (error) {
    if (generation === epoch) {
      if (error.status===404 && room) reset();
      connectionNotice(error.message);
    }
  } finally {
    polling = false;
    if (room?.phase !== 'closed' && room?.phase !== 'finished') schedule(room?.phase==='playing'?450:1600);
  }
}
async function act(path, body, returnToLobby=false) {
  if (acting || stopped) return;
  acting = true; epoch++;
  const generation = epoch;
  try {
    const next = await call(path, body);
    if (generation !== epoch) return;
    notice('');
    if (returnToLobby) reset();
    else {
      if (next.phase==='playing') await loadArt();
      if (generation===epoch) apply(next);
    }
  } catch (error) {
    if (generation===epoch) { if (error.status===404) reset(); actionError(error.message); }
  } finally { acting=false; schedule(100); }
}
async function shoot(point) {
  if (stopped || !board.ready || room?.phase !== 'playing' || acting || firing || performance.now()<nextShot) return;
  if (room.players[board.seat].coin<power) {actionError('本局游戏币不足，请降低炮档。');return;}
  const generation=epoch, id=room.roomId;
  const x=Math.max(0,Math.min(1000,point.x)), y=Math.max(0,Math.min(600,point.y));
  nextShot=performance.now()+430; firing=true;
  board.aim(board.seat,x,y);
  try {
    const next=await call('/rooms/'+id+'/action',{type:'shoot',requestId:crypto.randomUUID(),power,x,y});
    if (generation===epoch && room?.roomId===id) { apply(next); notice(''); }
  } catch (error) { if (generation===epoch) actionError(error.message); }
  finally { firing=false; }
}
$('pool').addEventListener('pointerdown',event=>{
  if (!event.isPrimary || event.button!==0) return;
  event.preventDefault(); $('pool').focus({preventScroll:true}); shoot(board.point(event));
});
$('pool').addEventListener('keydown',event=>{
  if (room?.phase!=='playing' || !['ArrowLeft','ArrowRight',' '].includes(event.key)) return;
  event.preventDefault();
  if (event.key===' ') shoot(board.target());
  else board.angles[board.seat]=Math.max(-1.4,Math.min(1.4,board.angles[board.seat]+(event.key==='ArrowLeft'?-.08:.08)));
});
for (const [id,delta] of [['up',1],['down',-1]]) $(id).onclick=()=>{
  power=(power-1+delta+7)%7+1; $('power').textContent=power; board.localPower=power;
};
$('friend').onchange=()=>{ $('invite').disabled=!$('friend').value; };
$('invite-form').onsubmit=event=>{event.preventDefault(); if ($('friend').value) act('/rooms',{uid:Number($('friend').value)});};
$('create-code-room').onclick=()=>act('/code-rooms',{});
$('join-code-form').onsubmit=event=>{
  event.preventDefault();
  const code=$('room-code-input').value.trim();
  if(code)act('/code-rooms/join',{code});
};
$('copy-room-link').onclick=async()=>{
  if(!room?.roomCode)return;
  const url=new URL(location.pathname,location.href);
  url.searchParams.set('code',room.roomCode);
  try{await navigator.clipboard.writeText(url.href);actionError('房间码邀请链接已复制，可以发给好友了。');}
  catch{window.prompt('复制以下邀请链接发给好友',url.href);}
};
function leave() { if (room) act('/rooms/'+room.roomId+'/action',{type:'leave'},true); }
$('cancel-invite').onclick=leave;
$('back').onclick=()=>{ if(room?.phase==='finished') leave(); else reset(); };
$('leave').onclick=()=>{if(confirm('退出会结束双方的这场捕鱼，确定退出吗？')) leave();};
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(timer);cancelAnimationFrame(animation);}else{schedule(0);draw();}});
window.addEventListener('online',()=>schedule(0));
window.addEventListener('pet-account-session',()=>{stopped=true;epoch++;room=null;clearTimeout(timer);cancelAnimationFrame(animation);notice('');show('guest');});
await A.ready;
if (A.session && !stopped) {show('lobby');poll();}
else {stopped=true;show('guest');}
