const A=window.PetAccount,$=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const call=(path,body,method='POST')=>A.request('/v1/social'+path,body===undefined?{}:{method,body:JSON.stringify(body)});
const notice=text=>{$('social-notice').textContent=text;};
const button=(text,fn,cls='')=>{const b=el('button',text,cls);b.type='button';b.onclick=async()=>{b.disabled=true;try{await fn();}catch(e){notice(e.message);}finally{b.disabled=b.dataset.pending==='true';}};return b;};
const when=value=>new Date(value*1000).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
let data=null,selected=null,refreshing=false,chatVersion=0,chatBusy=false,messages=new Map(),oldest=0,last=0,tab='chat',report=null,replayTimer;
const drafts=new Map();let searchPeople=[],renderedKey="",lastRead=0;
let inboxBusy=false,lastInboxCheck=0;
async function refreshGameInvites(force=false){
 if(inboxBusy||!A.session||document.hidden||(!force&&Date.now()-lastInboxCheck<10000))return;
 inboxBusy=true;lastInboxCheck=Date.now();
 try{
  await Promise.all([
   ...[['draw','draw-guess','你画我猜',''],['fish','fish-joy','双人捕鱼','回到双人渔场'],['fruit','fruit-duel','水果忍者','回到切果对战']].map(async ([id,api,label,resumeLabel])=>{
    const item=$(id+'-inbox'),link=$(id+'-inbox-link');
    try{
     const {invites,roomId}=await A.request('/v1/'+api+'/lobby',{timeoutMs:6000});
     if(!A.session){item.hidden=true;return;}
     const resume=resumeLabel&&roomId;
     item.hidden=!invites.length&&!resume;
     if(!item.hidden)link.textContent=resume?resumeLabel:invites.length===1?invites[0].from.nickname+' 邀你玩'+label+' · 查看邀请':'查看 '+invites.length+' 个'+label+'邀请';
    }catch{item.hidden=true;}
   }),
   (async()=>{
    const box=$('relay-inbox');
    if(!box)return;
    try{
     const {invites}=await A.request('/v1/relay-invites/lobby',{timeoutMs:6000});
     if(!A.session||!Array.isArray(invites)||!invites.length){box.hidden=true;box.replaceChildren();return;}
     box.hidden=false;
     box.replaceChildren(...invites.map(inv=>{
      const p=document.createElement('p');
      const a=el('a',`${inv.from.nickname} 邀你玩${inv.gameName}（${inv.code}）· 进入游戏`,'button primary');
      a.href=inv.path+'?room='+encodeURIComponent(inv.code);
      p.append(a);
      return p;
     }));
    }catch{box.hidden=true;}
   })()
  ]);
 }finally{inboxBusy=false;}
}
window.addEventListener('pet-account-session',()=>{for(const id of ['draw','fish','fruit'])$(id+'-inbox').hidden=true;if($('relay-inbox')){$('relay-inbox').hidden=true;$('relay-inbox').replaceChildren();}});
const display=f=>f.remark||f.nickname;
const peer=()=>data?.friends.find(f=>f.uid===selected);
function badges(p){const box=el('div',undefined,'identity-badges');box.append(el('span','Lv.'+p.level,'social-level'));if(p.title)box.append(el('span',p.title.name,'social-title'));return box;}
function portrait(p,cls='mini-pet'){const box=el('div',undefined,cls);if(!p){box.append(el('strong','尚未领养宠物'),el('small','先去宠物小屋相遇'));return box;}const img=el('img');img.src=`./assets/pets/${p.species}-${p.stage}.webp`;img.alt=p.name;box.append(img,el('strong',`${p.name} · Lv.${p.level}`),el('small',`${p.typeName} · HP ${p.maxHp}\n基础伤害 ${p.attack}`));return box;}
function render(){
 const key=JSON.stringify([data,selected]);if(key===renderedKey)return;renderedKey=key;
 for(const p of searchPeople){const row=[...document.querySelectorAll('.person-result')].find(n=>n.dataset.uid===String(p.uid));if(!row)continue;const request=data.requests.find(r=>r.person.uid===p.uid);p.relation=data.friends.some(f=>f.uid===p.uid)?'friend':request?(request.incoming?'incoming':'outgoing'):'none';const b=row.querySelector('button');b.textContent={none:'添加好友',friend:'已是好友 · 聊聊天',outgoing:'申请已发送',incoming:'对方已申请 · 查看'}[p.relation];b.dataset.pending=String(p.relation==='outgoing');b.disabled=p.relation==='outgoing';}

 $('copy-uid').disabled=false;$('copy-uid').textContent='我的 UID：'+data.me.uid+' · 复制';
 const pet=data.me.pet;$('my-pet-name').textContent=pet?`${pet.name} · Lv.${pet.level}`:'等待相遇';$('my-pet-stats').textContent=pet?`${pet.typeName} · 血量 ${pet.maxHp} · 基础伤害 ${pet.attack}`:'免费领养，开启好友切磋 →';if(pet)$('my-pet-image').src=`./assets/pets/${pet.species}-${pet.stage}.webp`;
 $('friend-count').textContent=data.friends.length;
 $('friend-list').replaceChildren(...data.friends.map(f=>{const b=button('',()=>selectFriend(f.uid),'friend-row');b.dataset.uid=f.uid;b.setAttribute('aria-pressed',String(selected===f.uid));const copy=el('span',undefined,'friend-copy');copy.append(el('strong',display(f)),el('small','UID '+f.uid));b.append(el('span',Array.from(display(f))[0]||'友','avatar'),copy);if(f.unread)b.append(el('span',f.unread>99?'99+':f.unread,'unread'));return b;}));
 if(!data.friends.length)$('friend-list').append(el('p','还没有好友，试试上方的 UID 或昵称搜索。','muted'));
 $('request-count').textContent=data.requests.length;
 $('request-list').replaceChildren(...data.requests.map(r=>{const item=el('div',undefined,'request-item');item.append(el('strong',r.person.nickname),el('p',`UID ${r.person.uid} · ${r.incoming?'向你申请好友':'等待对方同意'}`));const tools=el('div',undefined,'inline-actions');for(const action of r.incoming?['accept','reject']:['cancel'])tools.append(button({accept:'同意',reject:'婉拒',cancel:'取消申请'}[action],async()=>{await call('/requests/'+r.id,{action});await refresh();},action==='accept'?'primary':''));item.append(tools);return item;}));
 if(!data.requests.length)$('request-list').append(el('p','暂时没有好友申请。','muted'));
 if(data.requests.some(r=>r.incoming))$('request-section').open=true;
 const f=peer();$('empty-conversation').hidden=!!f;$('friend-detail').hidden=!f;
 if(!f)return;
 $('draw-with-friend').href='./draw-guess/?friend='+encodeURIComponent(f.uid);
 $('fish-with-friend').href='./fish-joy/duo.html?friend='+encodeURIComponent(f.uid);
 $('fruit-with-friend').href='./fruit-ninja/duel.html?friend='+encodeURIComponent(f.uid);
 const syncMoreGames=()=>{if($('more-games-select')&&$('more-games-go'))$('more-games-go').href=$('more-games-select').value+'?friend='+encodeURIComponent(f.uid);};
 syncMoreGames();
 if($('more-games-select'))$('more-games-select').onchange=syncMoreGames;
 $('chat-name').textContent=display(f);$('chat-identity').textContent=`昵称：${f.nickname} · UID ${f.uid}`;$('chat-badges').replaceChildren(badges(f));
 if(document.activeElement!==$('friend-remark'))$('friend-remark').value=f.remark;
 $('battle-preview').replaceChildren(portrait(data.me.pet),el('span','VS','versus'),portrait(f.pet));$('invite-battle').disabled=!data.me.pet||!f.pet;
 const battles=data.battles.filter(b=>b.sender.uid===f.uid||b.receiver.uid===f.uid);
 $('battle-count').textContent=battles.filter(b=>b.canAccept).length||'';
 $('battle-list').replaceChildren(...battles.map(b=>{const row=el('div',undefined,'battle-item');const labels={pending:b.canAccept?'好友邀你来切磋':'等待好友应战',finished:'对战已结束',rejected:'邀请已婉拒',cancelled:'邀请已取消',expired:'邀请已过期'};row.append(el('strong',labels[b.status]),el('small',when(b.created)+' · 对战 #'+b.id));const tools=el('div',undefined,'inline-actions');
  if(b.canAccept)tools.append(button('接受并开战',async()=>{const result=await call('/battles/'+b.id,{action:'accept'});await refresh();if(result.result)openReport(result);},'primary'),button('婉拒',async()=>{await call('/battles/'+b.id,{action:'reject'});await refresh();}));
  if(b.canCancel)tools.append(button('取消邀请',async()=>{await call('/battles/'+b.id,{action:'cancel'});await refresh();}));
  if(b.status==='finished')tools.append(button('查看战报',async()=>openReport(await call('/battles/'+b.id))));row.append(tools);return row;}));
 if(!battles.length)$('battle-list').append(el('p','还没有切磋记录。发出第一份邀请吧。','muted'));
}
async function refresh(){if(refreshing||!A.session||document.hidden)return;refreshing=true;try{const next=await call('');data=next;if(selected&&!peer()){selected=null;messages.clear();chatVersion++;}if(!selected&&data.friends.length){await selectFriend(data.friends[0].uid);}else render();}catch(e){notice(e.message);}finally{refreshing=false;}}
async function selectFriend(uid){if(selected===uid)return;if(selected)drafts.set(selected,$('message-body').value);selected=uid;let pending;try{pending=JSON.parse(sessionStorage.getItem(`pet234:message-pending:${A.owner}:${uid}`));}catch{}$('message-body').value=drafts.get(uid)??pending?.body??'';chatVersion++;messages.clear();last=0;oldest=0;lastRead=0;chatBusy=false;render();renderMessages();await loadMessages();}
function renderMessages(){const box=$('messages'),atBottom=box.scrollHeight-box.scrollTop-box.clientHeight<80;const ordered=[...messages.values()].sort((a,b)=>a.id-b.id);box.replaceChildren(...ordered.map(m=>{const row=el('article',undefined,'message'+(m.mine?' mine':''));row.dataset.messageId=m.id;const time=el('time',when(m.created));time.dateTime=new Date(m.created*1000).toISOString();row.append(el('p',m.body),time);return row;}));if(!ordered.length)box.append(el('p','还没有消息，打个招呼吧。','chat-empty'));if(atBottom)box.scrollTop=box.scrollHeight;}
async function loadMessages(older=false){if(!peer()||chatBusy)return;const uid=selected,version=chatVersion;chatBusy=true;try{const query=older?'?before='+oldest:last?'?after='+last:'';const result=await call(`/friends/${uid}/messages${query}`);if(version!==chatVersion)return;
 const box=$('messages'),height=box.scrollHeight,position=box.scrollTop;for(const m of result.messages)messages.set(m.id,m);if(messages.size){const ids=[...messages.keys()];oldest=Math.min(...ids);last=Math.max(...ids);}if(!last||older||!query)$('older-messages').hidden=!result.hasMore;
 if(result.messages.length||!messages.size)renderMessages();if(older)box.scrollTop=position+(box.scrollHeight-height);
 if(tab==='chat'&&!document.hidden&&last>lastRead){const through=last;await call(`/friends/${uid}/read`,{through});if(version===chatVersion){lastRead=through;if(peer()?.uid===uid&&peer().unread){peer().unread=0;render();}}}
 }catch(e){notice(e.message);}finally{if(version===chatVersion)chatBusy=false;}}
function setTab(value){tab=value;$('chat-pane').hidden=value!=='chat';$('battle-pane').hidden=value!=='battle';$('chat-tab').setAttribute('aria-selected',String(value==='chat'));$('battle-tab').setAttribute('aria-selected',String(value==='battle'));if(value==='chat')loadMessages();}
$('chat-tab').onclick=()=>setTab('chat');$('battle-tab').onclick=()=>setTab('battle');$('older-messages').onclick=()=>loadMessages(true);
$('search-form').onsubmit=async e=>{e.preventDefault();const query=$('friend-query').value.trim();if(!query)return;const b=e.submitter;b.disabled=true;try{const result=await call('/search?q='+encodeURIComponent(query));searchPeople=result.users;$('search-results').replaceChildren(...result.users.map(p=>{const row=el('article',undefined,'person-result');row.dataset.uid=p.uid;row.append(el('strong',p.nickname),el('p','UID '+p.uid),badges(p));const label={none:'添加好友',friend:'已是好友 · 聊聊天',outgoing:'申请已发送',incoming:'对方已申请 · 查看'}[p.relation];const b=button(label,async()=>{if(p.relation==='friend'){await selectFriend(p.uid);$('friend-detail').scrollIntoView({behavior:'smooth',block:'start'});}else if(p.relation==='incoming'){$('request-section').open=true;$('request-section').scrollIntoView({behavior:'smooth'});}else{await call('/requests',{uid:p.uid});b.textContent='申请已发送';p.relation='outgoing';await refresh();notice('好友申请已发送，等待对方同意。');}});if(p.relation==='outgoing'){b.disabled=true;b.dataset.pending='true';}row.append(b);return row;}));if(!result.users.length)$('search-results').append(el('p','没有找到匹配用户，请检查 UID 或昵称。','muted'));}catch(error){notice(error.message);}finally{b.disabled=false;}};
$('remark-form').onsubmit=async e=>{e.preventDefault();if(!peer())return;const uid=selected,b=e.submitter;b.disabled=true;try{await call(`/friends/${uid}/remark`,{remark:$('friend-remark').value},'PUT');notice('备注已保存，仅自己可见。');await refresh();}catch(error){notice(error.message);}finally{b.disabled=false;}};
$('remove-friend').onclick=async()=>{if(!peer()||!confirm('删除这位好友？删除后无法继续互发消息或发起对战。'))return;try{await call(`/friends/${selected}/remove`,{});await refresh();}catch(e){notice(e.message);}};
$('message-form').onsubmit=async e=>{e.preventDefault();if(!peer())return;const uid=selected,body=$('message-body').value.trim();if(!body)return;const b=$('send-message');if(b.disabled)return;b.disabled=true;
 const key=`pet234:message-pending:${A.owner}:${uid}`;let pending;try{pending=JSON.parse(sessionStorage.getItem(key));}catch{}if(!pending||pending.body!==body)pending={body,requestId:crypto.randomUUID()};try{sessionStorage.setItem(key,JSON.stringify(pending));await call(`/friends/${uid}/messages`,pending);sessionStorage.removeItem(key);drafts.delete(uid);if(selected===uid&&$('message-body').value.trim()===body)$('message-body').value='';if(selected===uid){await loadMessages();$('messages').scrollTop=$('messages').scrollHeight;}notice('消息已发送。');}catch(error){notice(error.message+' 消息未清空，可以重试。');}finally{b.disabled=false;}};
$('message-body').onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();$('message-form').requestSubmit();}};
$('invite-battle').onclick=async()=>{if(!peer())return;const uid=selected,b=$('invite-battle');b.disabled=true;const key=`pet234:battle-pending:${A.owner}:${uid}`;let id=sessionStorage.getItem(key)||crypto.randomUUID();sessionStorage.setItem(key,id);try{await call('/battles',{uid,requestId:id});sessionStorage.removeItem(key);notice('对战邀请已发送，等待好友接受。');await refresh();}catch(error){notice(error.message);}finally{b.disabled=!data?.me.pet||!peer()?.pet;}};
$('copy-uid').onclick=async()=>{if(!data)return;try{await navigator.clipboard.writeText(String(data.me.uid));notice('UID 已复制：'+data.me.uid);}catch{notice('你的 UID：'+data.me.uid+'，可以长按选择后复制。');}};
$('refresh-social').onclick=async()=>{refreshGameInvites(true);await refresh();await loadMessages();};
function openReport(b){clearInterval(replayTimer);report=b;paintReport(b.result.events.length);$('battle-dialog').showModal();}
function paintReport(count){const r=report.result,done=count>=r.events.length,hp=count?r.events[count-1].hp:r.fighters.map(f=>f.maxHp);$('battle-result').textContent=done?(r.winner===null?'旗鼓相当，这次是平局。':`${r.players[r.winner].nickname}的${r.fighters[r.winner].name}获胜！`):'正在回放这场切磋…';
 $('battle-fighters').replaceChildren(...r.fighters.map((f,i)=>{const card=portrait(f,'fighter');card.prepend(el('h3',r.players[i].nickname+' · UID '+r.players[i].uid));const bar=el('progress');bar.max=f.maxHp;bar.value=hp[i];bar.setAttribute('aria-label',r.players[i].nickname+'的宠物血量');card.append(bar,el('b',`${hp[i]} / ${f.maxHp} HP`));return card;}));
 $('battle-log').replaceChildren(...r.events.slice(0,count).map(event=>el('p',`第 ${event.turn} 次攻击 · ${r.players[event.actor].nickname}的${r.fighters[event.actor].name}造成 ${event.damage} 点伤害${event.multiplier===1?'':event.multiplier===1.5?'（克制 ×1.5）':'（被克制 ×0.7）'}`)));$('battle-log').scrollTop=$('battle-log').scrollHeight;
}
$('replay-battle').onclick=()=>{if(!report)return;clearInterval(replayTimer);let i=0;paintReport(0);replayTimer=setInterval(()=>{paintReport(++i);if(i===report.result.events.length)clearInterval(replayTimer);},550);};
$('skip-battle').onclick=()=>{clearInterval(replayTimer);if(report)paintReport(report.result.events.length);};$('close-battle').onclick=()=>$('battle-dialog').close();$('battle-dialog').onclose=()=>clearInterval(replayTimer);
await A.ready;$('login-prompt').hidden=!!A.session;$('social-app').hidden=!A.session;
if(A.session){
 let pollTimer,polling=false;
 async function poll(){
  clearTimeout(pollTimer);if(polling||document.hidden||!navigator.onLine)return;polling=true;
  try{refreshGameInvites();await refresh();await loadMessages();}finally{polling=false;if(!document.hidden)pollTimer=setTimeout(poll,4000);}
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(pollTimer);clearInterval(replayTimer);}else poll();});
 window.addEventListener('online',poll);window.addEventListener('offline',()=>clearTimeout(pollTimer));
 await poll();
}
