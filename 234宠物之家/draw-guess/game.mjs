import {Sketchpad} from './board.mjs?v=1';

const A = window.PetAccount;
const $ = id => document.getElementById(id);
const api = '/v1/draw-guess';
const requestedFriend = new URLSearchParams(location.search).get('friend');
const requestedCode = (new URLSearchParams(location.search).get('code') || new URLSearchParams(location.search).get('room') || '').trim();
if (/^\d{1,16}$/.test(requestedFriend || '')) {
  $('guest').querySelector('a').href += '&friend=' + requestedFriend;
}
if (/^[Rr]?[0-9]{6}$/.test(requestedCode)) {
  $('room-code-input').value = requestedCode.toUpperCase().startsWith('R') ? requestedCode.toUpperCase() : 'R' + requestedCode;
}
let state = null, clockOffset = 0, requestEpoch = 0, friendsAt = 0;
let pollTimer, polling = false, pollAgain = false, stopped = !A?.session;
let busy = false, fullBoard = false, lastFriends = '', lastInvites = '', lastGuesses = '', lastScores = '';
let chosenFriend = requestedFriend;
const node = (tag,text) => { const el=document.createElement(tag); el.textContent=text; return el; };
function notice(message, connection=false) {
  $('notice').textContent=message;
  $('notice').dataset.connection=String(connection);
}
function isOwner() {
  try { A.assertOwner(); return !!A.session && !stopped; } catch { return false; }
}
function call(path, body) {
  return A.request(api+path, body ? {method:'POST',body:JSON.stringify(body),timeoutMs:7000} : {timeoutMs:7000});
}
function useRoomView(view) {
  for (const id of ['guest','lobby','waiting','game']) $(id).hidden = view !== id;
}
function roomURL(id) { return '/rooms/'+encodeURIComponent(id); }
function activePainter(s) { return s?.phase === 'drawing' && s.you === s.painter; }
function updateTime(serverNow) {
  if (Number.isFinite(serverNow)) clockOffset = serverNow*1000-Date.now();
}
function remaining() { return Math.max(0, Math.ceil(state.deadline - (Date.now()+clockOffset)/1000)); }
function clock() {
  if (!state || !['invited','waiting_code','drawing','reveal'].includes(state.phase)) return;
  if (state.phase === 'invited') {
    $('waiting-title').textContent='已发出邀请';
    $('waiting-text').textContent='等待'+opponent().nickname+'接受邀请，剩余 '+remaining()+' 秒。';
  } else if (state.phase === 'waiting_code') {
    $('waiting-title').textContent='房间码：'+(state.roomCode||'');
    $('waiting-text').textContent='把房间码 '+(state.roomCode||'')+' 或邀请链接发给好友，对方加入后立即开始。剩余 '+remaining()+' 秒。';
  } else {
    $('clock').textContent=(state.phase === 'reveal' ? '揭晓 ' : '') + remaining()+' 秒';
  }
}
function opponent() { return state.players.find(p=>p.uid!==state.you); }
function showLobby(message='') {
  state=null; requestEpoch++; fullBoard=false;
  board.update(null,false);
  lastGuesses = lastScores = lastInvites = '';
  $('incoming').replaceChildren();
  $('prompt').textContent=''; $('answer').value=''; $('guesses').replaceChildren();
  useRoomView(isOwner() ? 'lobby' : 'guest');
  if (message) notice(message);
  schedulePoll(0);
}
const board = new Sketchpad($('canvas'), async item=>{
  if (!state || item.turn.roomId!==state.roomId || item.board!==state.board || !activePainter(state)) return;
  await action({type:'stroke',round:item.turn.round,turnId:item.turn.turnId,stroke:item.stroke});
}, message=>notice(message));

function syncButtons() {
  $('invite').disabled=busy || !$('friend').value;
  $('create-code-room').disabled=busy;
  $('join-code-btn').disabled=busy;
  $('cancel-invite').disabled=$('leave').disabled=busy;
  $('submit-guess').disabled=busy || !state || state.phase!=='drawing' || activePainter(state);
  $('clear').disabled=busy || !activePainter(state);
  $('rematch').disabled=busy || state?.rematchVotes?.includes(state.you);
  for (const b of $('incoming').querySelectorAll('game-key')) b.disabled=busy;
}

function renderState(previous) {
  if (state.phase === 'closed') {
    showLobby(({declined:'邀请已婉拒。',left:'本局已结束。',expired:'邀请已过期。'})[state.reason] || '本局已结束。');
    return;
  }
  if (state.phase === 'invited' || state.phase === 'waiting_code') {
    useRoomView('waiting');
    $('copy-room-link').hidden = state.phase !== 'waiting_code';
    $('cancel-invite').textContent = state.phase === 'waiting_code' ? '退出房间' : '取消邀请';
    clock(); syncButtons(); return;
  }
  useRoomView('game');
  const player = activePainter(state), guessing = state.phase==='drawing' && !player;
  const transition = !previous || previous.turnId!==state.turnId || previous.phase!==state.phase;
  if (transition) $('answer').value='';
  $('round').textContent='第 '+state.round+' / '+state.totalRounds+' 轮';
  $('turn').textContent=({drawing:player?'轮到你画':'轮到你猜',reveal:state.reason==='correct'?'猜对了！':'时间到',finished:'本局结束'})[state.phase];
  $('prompt').textContent=state.phase==='drawing' ? (player?'请画出：'+state.word : '看 '+opponent().nickname+' 画，猜一个词。')
    : state.word ? '本轮答案：'+state.word : '本局画板';
  $('tools').hidden=!player;
  $('guess-form').hidden=!guessing;
  $('rematch').hidden=state.phase!=='finished';
  $('rematch').textContent=state.rematchVotes?.includes(state.you)?'已同意再玩':state.rematchVotes?.length?'接受再玩一局':'再玩一局';
  $('clock').textContent=''; clock();
  const scoreKey=JSON.stringify([state.players,state.painter,state.phase]);
  if (scoreKey!==lastScores) {
    lastScores=scoreKey;
    $('scores').replaceChildren(...state.players.map(p=>{
      const row=document.createElement('li'), label=node('span',p.nickname+(p.uid===state.you?'（你）':''));
      if (state.phase==='drawing') label.append(node('small',p.uid===state.painter?' · 画':' · 猜'));
      row.append(label,node('strong',p.score+' 分')); return row;
    }));
  }
  const guesses=state.guesses||[], guessKey=JSON.stringify(guesses);
  if (guessKey!==lastGuesses) {
    lastGuesses=guessKey;
    $('guesses').replaceChildren(...guesses.map(g=>node('li',g.text)));
    $('guesses').scrollTop=$('guesses').scrollHeight;
  }
  const scores=state.players.map(p=>p.score);
  $('result').textContent=state.phase==='reveal'?'倒计时结束后自动进入下一步。':state.phase==='finished'?
    (scores[0]===scores[1]?'双方平分。':state.players[scores[0]>scores[1]?0:1].nickname+' 获胜。'):'';
  syncButtons();
}
function apply(next) {
  if (!isOwner() || !next) return;
  if (next.unchanged) { if (state && next.version>=state.version) updateTime(next.serverNow); return; }
  if (state && (next.roomId!==state.roomId || next.version<state.version)) return;
  if (!board.update(next,activePainter(next))) { fullBoard=true; schedulePoll(0); return; }
  fullBoard=false;
  const previous=state; state=next;
  updateTime(next.serverNow);
  renderState(previous);
}
async function action(body, id=state?.roomId) {
  if (!id || !isOwner()) return;
  const epoch=requestEpoch;
  const query=state?.roomId===id && !fullBoard ? board.query() : new URLSearchParams();
  const response=await call(roomURL(id)+'/action?'+query,body);
  if (epoch===requestEpoch) apply(response);
}
async function userAction(fn) {
  if (busy || !isOwner()) return;
  busy=true; syncButtons(); notice('');
  try { await fn(); }
  catch (e) { if (isOwner()) notice(e.message); }
  finally { busy=false; syncButtons(); schedulePoll(0); }
}

const colors=[['墨黑','#243a35'],['红色','#bd4b45'],['橙色','#ba7518'],['绿色','#388052'],['蓝色','#296ea0'],['紫色','#8556a0']];
for (const [label,color] of colors) {
  const b=document.createElement('game-key'); b.type='button'; b.className='swatch';
  b.style.setProperty('--color',color); b.title=b.ariaLabel=label;
  b.setAttribute('aria-pressed',String(color===board.color));
  b.onclick=()=>{ board.color=color; for(const s of $('colors').children) s.setAttribute('aria-pressed',String(s===b)); };
  $('colors').append(b);
}
$('width').onchange=()=>{ board.width=Number($('width').value); };
$('clear').onclick=()=>userAction(async()=>{
  if (!activePainter(state) || !confirm('清空本轮画板？')) return;
  if (board.pending.length) { notice('还有笔画正在同步，请稍后清屏。'); return; }
  await action({type:'clear',round:state.round,turnId:state.turnId});
});
$('guess-form').onsubmit=e=>{
  e.preventDefault();
  const text=$('answer').value.trim(); if (!text || state?.phase!=='drawing' || activePainter(state)) return;
  userAction(async()=>{
    await action({type:'guess',round:state.round,turnId:state.turnId,text});
    if ($('answer').value.trim()===text) $('answer').value='';
  });
};
$('rematch').onclick=()=>userAction(()=>action({type:'rematch'}));
$('cancel-invite').onclick=()=>userAction(()=>action({type:'leave'}));
$('leave').onclick=()=>userAction(async()=>{
  if (state?.phase!=='finished' && !confirm('退出后双方本局都会结束，确定退出？')) return;
  await action({type:'leave'});
});
$('friend').onchange=()=>{ chosenFriend=$('friend').value; syncButtons(); };
$('invite-form').onsubmit=e=>{
  e.preventDefault();
  const uid=Number($('friend').value);
  if (!Number.isSafeInteger(uid) || uid<=0) return;
  userAction(async()=>{const epoch=++requestEpoch;const next=await call('/rooms',{uid});if(epoch===requestEpoch)apply(next);});
};
$('create-code-room').onclick=()=>userAction(async()=>{
  const epoch=++requestEpoch;
  const next=await A.request(api+'/code-rooms',{method:'POST',timeoutMs:7000});
  if(epoch===requestEpoch)apply(next);
});
$('join-code-form').onsubmit=e=>{
  e.preventDefault();
  const raw=$('room-code-input').value.trim();
  if(!raw)return;
  userAction(async()=>{
    const epoch=++requestEpoch;
    const next=await call('/code-rooms/join',{code:raw});
    if(epoch===requestEpoch)apply(next);
  });
};
$('copy-room-link').onclick=async()=>{
  if(!state?.roomCode)return;
  const url=new URL(location.pathname,location.href);
  url.searchParams.set('code',state.roomCode);
  try{await navigator.clipboard.writeText(url.href);notice('房间码邀请链接已复制，可以发给好友了。');}
  catch{window.prompt('复制以下邀请链接发给好友',url.href);}
};
async function loadFriends() {
  const {friends}=await A.request('/v1/social',{timeoutMs:7000});
  if (!isOwner()) return;
  friendsAt=Date.now();
  const key=JSON.stringify(friends.map(f=>[f.uid,f.nickname,f.remark]));
  if (key===lastFriends) return;
  lastFriends=key;
  $('friend').replaceChildren(new Option(friends.length?'请选择一位好友':'还没有好友，先到好友小院添加',''));
  for(const f of friends) $('friend').add(new Option((f.remark||f.nickname)+' · '+f.uid,String(f.uid)));
  if (chosenFriend && friends.some(f=>String(f.uid)===String(chosenFriend))) $('friend').value=String(chosenFriend);
  $('friend').disabled=!friends.length;
  syncButtons();
}
function renderInvites(invites) {
  const key=JSON.stringify(invites);
  if (key===lastInvites) return;
  lastInvites=key;
  if (!invites.length) { $('incoming').replaceChildren(node('p','暂无待处理邀请。')); return; }
  $('incoming').replaceChildren(...invites.map(inv=>{
    const item=document.createElement('div'), actions=document.createElement('div');
    item.className='invite-card'; actions.className='actions';
    item.append(node('strong',inv.from.nickname+' 邀请你一起玩'),node('small',
      new Date(inv.expiresAt*1000).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'})+' 前有效'));
    for(const [label,type] of [['接受邀请','accept'],['婉拒','decline']]){
      const b=node('game-key',label); b.type='button'; if(type==='accept') b.className='primary';
      b.onclick=()=>userAction(async()=>{requestEpoch++; await action({type},inv.roomId);});
      actions.append(b);
    }
    item.append(actions);return item;
  }));
}
let loadingFriends=false;
async function refresh() {
  if (polling) { pollAgain=true; return; }
  if (!isOwner() || document.hidden) return;
  polling=true;
  const epoch=requestEpoch;
  try {
    if (state) {
      const id=state.roomId, query=fullBoard?new URLSearchParams():board.query();
      if (!fullBoard) query.set('since',state.version);
      const next=await call(roomURL(id)+'?'+query);
      if (requestEpoch===epoch && state?.roomId===id) apply(next);
    } else {
      if (!loadingFriends && Date.now()-friendsAt>60000) {
        loadingFriends=true;
        loadFriends().catch(e=>{ if(isOwner()){friendsAt=Date.now()-55000;notice(e.message);} }).finally(()=>{loadingFriends=false;});
      }
      const data=await call('/lobby');
      if (epoch!==requestEpoch || !isOwner() || state) return;
      if (data.roomId) {
        const next=await call(roomURL(data.roomId));
        if (epoch===requestEpoch && !state) apply(next);
      } else renderInvites(data.invites);
    }
    if ($('notice').dataset.connection==='true') notice('');
  } catch(e) {
    if (epoch===requestEpoch && isOwner()) {
      if (e.status===404 && state) showLobby('这局已结束，请重新邀请好友。');
      else notice(e.message,true);
    }
  } finally {
    polling=false;
    const delay=pollAgain?0:state?.phase==='drawing'?750:state?1100:3000;
    pollAgain=false; schedulePoll(delay);
  }
}
function schedulePoll(delay) {
  clearTimeout(pollTimer);
  if (!stopped && !document.hidden) pollTimer=setTimeout(refresh,delay);
}
function signOut() {
  stopped=true; clearTimeout(pollTimer); lastFriends=''; friendsAt=0;
  $('friend').replaceChildren(); $('scores').replaceChildren(); $('result').textContent='';
  showLobby(); notice('');
}
window.addEventListener('pet-account-session',signOut);
window.addEventListener('pageshow',()=>{ if(isOwner()) schedulePoll(0); else signOut(); });
window.addEventListener('online',()=>schedulePoll(0));
document.addEventListener('visibilitychange',()=>{
  if (document.hidden) { board.endStroke(); clearTimeout(pollTimer); }
  else if (isOwner()) schedulePoll(0); else signOut();
});
setInterval(clock,300);
if (isOwner()) {
  useRoomView('lobby');
  if (location.hash==='#invites') $('invites').focus({preventScroll:false});
  schedulePoll(0);
} else signOut();
