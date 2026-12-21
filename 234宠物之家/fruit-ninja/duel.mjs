import {DuelBoard} from './duel-board.mjs?v=1';

const A = window.PetAccount;
const $ = id => document.getElementById(id);
const panels = ['guest','lobby','waiting','match','result'];
const base = '/v1/fruit-duel';
const board = new DuelBoard($('court'), submitSlice);
let selectedFriend = new URLSearchParams(location.search).get('friend') || '';
const requestedCode = (new URLSearchParams(location.search).get('code') || new URLSearchParams(location.search).get('room') || '').trim();
if (/^[Rr]?[0-9]{6}$/.test(requestedCode)) {
  $('room-code-input').value = requestedCode.toUpperCase().startsWith('R') ? requestedCode.toUpperCase() : 'R' + requestedCode;
}
let room = null, ownerGone = false, actionPending = false, polling = false, generation = 0;
let pollTimer, clockFrame, inboxKey = null, friendsRead = -Infinity, noticeUntil = 0;
let offset = 0, fastest = Infinity, sound = true;
try { sound = localStorage.getItem('pet234:fruit-duel:sound') !== 'off'; } catch { /* optional preference */ }

function show(id) {
  for (const panel of panels) $(panel).hidden = panel !== id;
}
function report(message, hold = false) {
  if (hold) noticeUntil = performance.now() + 4500;
  if (hold || performance.now() >= noticeUntil) $('notice').textContent = message;
}
function refreshSound() {
  board.setSound(sound);
  $('sound').textContent = sound ? '音效开' : '音效关';
  $('sound').setAttribute('aria-pressed', String(sound));
}
$('sound').onclick = () => {
  sound = !sound;
  try { localStorage.setItem('pet234:fruit-duel:sound', sound ? 'on' : 'off'); } catch { /* optional preference */ }
  refreshSound();
};
refreshSound();

async function request(path, body) {
  const sent = performance.now();
  const data = await A.request(base + path, body
    ? {method:'POST', body:JSON.stringify(body), timeoutMs:5000}
    : {timeoutMs:5000});
  const elapsed = performance.now() - sent;
  if (Number.isFinite(data.serverNow) && elapsed <= fastest + 35) {
    offset = data.serverNow - Date.now() + elapsed / 2;
    fastest = Math.min(elapsed, fastest);
  }
  return data;
}
function schedule(delay = 0) {
  clearTimeout(pollTimer);
  if (!document.hidden && !ownerGone) pollTimer = setTimeout(poll, delay);
}
function showClock() {
  cancelAnimationFrame(clockFrame);
  if (document.hidden || !room || !['ready','playing'].includes(room.phase)) return;
  const now = Date.now() + offset;
  const ready = now < room.startAt;
  const seconds = Math.max(0, Math.ceil(((ready ? room.startAt : room.endAt) - now) / 1000));
  $('countdown').hidden = !ready;
  const label = ready ? '准备开始' : seconds ? '剩余时间' : '正在结算';
  const display = ready ? String(seconds) : Math.floor(seconds/60) + ':' + String(seconds%60).padStart(2,'0');
  if ($('clock').textContent !== display) $('clock').textContent = display;
  if ($('time-label').textContent !== label) $('time-label').textContent = label;
  if (ready && $('count').textContent !== display) $('count').textContent = display;
  clockFrame = requestAnimationFrame(showClock);
}

function apply(next) {
  if (room?.roomId === next.roomId && next.serverNow < room.serverNow) return;
  const previousPhase = room?.phase;
  room = next;
  if (next.phase === 'ready' || next.phase === 'playing') {
    show('match');
    for (const [i, player] of next.players.entries()) {
      $('name-'+i).textContent = player.nickname + (player.uid === next.you ? '（我）' : '');
      $('score-'+i).textContent = player.score;
    }
    board.setRoom(next, offset);
    if (previousPhase !== next.phase) showClock();
    return;
  }
  cancelAnimationFrame(clockFrame);
  board.clear();
  if (next.phase === 'invited' || next.phase === 'waiting_code') {
    show('waiting');
    const byCode = next.phase === 'waiting_code';
    $('wait-title').textContent = byCode ? '房间码：' + (next.roomCode || '') : '等待好友接受';
    $('wait-copy').textContent = byCode
      ? '把房间码 ' + (next.roomCode || '') + ' 或邀请链接发给好友，对方加入后立即开始切果对战。'
      : '已邀请' + next.players[1].nickname + '。对方可在好友小院或对战大厅接受邀请。';
    $('copy-room-link').hidden = !byCode;
    $('cancel-invite').textContent = byCode ? '退出房间' : '取消邀请';
    return;
  }
  show('result');
  const finished = next.phase === 'finished';
  $('final-scores').hidden = !finished;
  if (finished) {
    const winner = next.players[next.winner];
    $('end-title').textContent = !winner ? '平局' : winner.uid === next.you ? '你赢了！' : '对手获胜';
    $('end-copy').textContent = winner ? winner.nickname + ' 得分更高，赢下本局。' : '时间到，两位选手得分相同。';
    next.players.forEach((p,i) => {
      $('final-name-'+i).textContent = p.nickname + (p.uid === next.you ? '（我）' : '');
      $('final-score-'+i).textContent = p.score;
    });
    selectedFriend = String(next.players.find(p => p.uid !== next.you).uid);
  } else {
    $('end-title').textContent = '本局已关闭';
    $('end-copy').textContent = next.reason === 'declined' ? '好友已婉拒邀请。' : '邀请已取消或有玩家退出。';
  }
}
function reset() {
  generation++;
  room = null; inboxKey = null; friendsRead = -Infinity;
  cancelAnimationFrame(clockFrame); board.clear();
  show('lobby'); schedule();
}
function updateInvites(list) {
  const key = JSON.stringify(list);
  if (key === inboxKey) return;
  inboxKey = key;
  const inbox = $('inbox');
  inbox.replaceChildren();
  if (!list.length) inbox.textContent = '暂时没有邀请。';
  for (const invitation of list) {
    const row = document.createElement('div'); row.className = 'invite-row';
    const from = document.createElement('span'); from.textContent = invitation.from.nickname + ' 邀你切水果';
    row.append(from);
    for (const [type, label] of [['accept','接受'],['decline','婉拒']]) {
      const b = document.createElement('game-key'); b.type = 'button'; b.textContent = label;
      if (type === 'accept') b.className = 'primary';
      b.onclick = () => action('/rooms/'+invitation.roomId+'/action', {type}, type === 'decline');
      row.append(b);
    }
    inbox.append(row);
  }
}
async function updateFriends(epoch) {
  const {friends} = await A.request('/v1/social',{timeoutMs:5000});
  if (epoch !== generation || ownerGone) return;
  const selector = $('friend');
  selector.replaceChildren(new Option(friends.length ? '请选择一位好友' : '先到好友小院添加好友', ''));
  for (const p of friends) selector.add(new Option((p.remark || p.nickname) + ' · '+p.uid, p.uid));
  if (friends.some(p=>String(p.uid)===selectedFriend)) selector.value = selectedFriend;
  selector.disabled = !friends.length;
  $('invite').disabled = !selector.value;
  friendsRead = performance.now();
}
async function poll() {
  if (ownerGone || document.hidden) return;
  if (polling || actionPending) { schedule(200); return; }
  const epoch = generation;
  polling = true;
  try {
    let id = room?.roomId;
    if (!id) {
      const lobby = await request('/lobby');
      if (epoch !== generation) return;
      id = lobby.roomId;
      if (!id) {
        show('lobby'); updateInvites(lobby.invites);
        if (performance.now()-friendsRead > 60000) await updateFriends(epoch);
      }
    }
    if (id && epoch === generation) {
      const view = await request('/rooms/'+id);
      if (epoch === generation) apply(view);
    }
    if (epoch === generation) report('');
  } catch (error) {
    if (epoch === generation) {
      if (error.status === 404 && room) reset();
      report(error.message);
    }
  } finally {
    polling = false;
    if (!['closed','finished'].includes(room?.phase)) schedule(room && !['invited','waiting_code'].includes(room.phase) ? 380 : 1500);
  }
}
async function action(path, body, toLobby = false) {
  if (ownerGone || actionPending) return;
  actionPending = true;
  const epoch = ++generation;
  try {
    const view = await request(path,body);
    if (epoch !== generation) return;
    noticeUntil=0; report('');
    if (toLobby) reset();
    else apply(view);
  } catch (error) {
    if (epoch !== generation) return;
    if (error.status===404) reset();
    report(error.message,true);
  } finally {
    actionPending = false;
    if (!['closed','finished'].includes(room?.phase)) schedule();
  }
}
async function submitSlice(swipe) {
  if (ownerGone || actionPending || !room || !['ready','playing'].includes(room.phase)) return false;
  const id = room.roomId, epoch = generation;
  try {
    const view = await request('/rooms/'+id+'/action', swipe);
    if (epoch !== generation || room?.roomId !== id) return false;
    apply(view); return true;
  } catch (error) {
    if (epoch === generation && (error.status === 401 || !error.status)) report(error.message,true);
    return false;
  }
}
$('friend').onchange = () => { selectedFriend = $('friend').value; $('invite').disabled = !selectedFriend; };
$('invite-form').onsubmit = event => {
  event.preventDefault();
  if ($('friend').value) action('/rooms',{uid:Number($('friend').value)});
};
$('create-code-room').onclick = () => action('/code-rooms', {});
$('join-code-form').onsubmit = event => {
  event.preventDefault();
  const code = $('room-code-input').value.trim();
  if (code) action('/code-rooms/join', {code});
};
$('copy-room-link').onclick = async () => {
  if (!room?.roomCode) return;
  const url = new URL(location.pathname, location.href);
  url.searchParams.set('code', room.roomCode);
  try { await navigator.clipboard.writeText(url.href); report('房间码邀请链接已复制，可以发给好友了。', true); }
  catch { window.prompt('复制以下邀请链接发给好友', url.href); }
};
const leave = () => { if (room) action('/rooms/'+room.roomId+'/action',{type:'leave'},true); };
$('cancel-invite').onclick = leave;
$('leave').onclick = () => { if (confirm('确定退出并结束双方的这场对战吗？')) leave(); };
$('back').onclick = () => { if (room?.phase === 'finished') leave(); else reset(); };
window.addEventListener('online',()=>schedule());
document.addEventListener('visibilitychange',()=>{
  if (document.hidden) { clearTimeout(pollTimer); cancelAnimationFrame(clockFrame); }
  else { fastest = Infinity; schedule(); showClock(); }
});
window.addEventListener('pet-account-session',()=>{
  ownerGone = true; generation++; room = null; clearTimeout(pollTimer); cancelAnimationFrame(clockFrame);
  board.clear(); noticeUntil = 0; report(''); show('guest');
});
await A.ready;
if (A.session && !ownerGone) { show('lobby'); poll(); }
else { ownerGone = true; show('guest'); report(''); }
