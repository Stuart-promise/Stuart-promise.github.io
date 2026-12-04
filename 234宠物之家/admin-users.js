const A=window.PetAccount,$=id=>document.getElementById(id),panel=$('users-admin');
let page=1,query='',generation=0,loaded=false;
const node=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
const modules={'vocab-cet4':'大学四级单词','vocab-cet6':'大学六级单词',animal2048:'动物 2048',blocks:'俄罗斯方块','animal-drop':'动物合成','probably-stolen':'Probably Stolen','stardew-valley':'星露谷物语',...window.CreativeSave.titles};
const date=value=>value?new Date(value*1000).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',hour12:false}):'暂无';
function titleBadge(title){const e=node('span','title-badge',title.name);e.dataset.color=title.color;return e;}

// Keep only the unconfirmed amount and nonce in this tab, never a session token.
const grantKey=u=>'pet234:grant:'+A.owner+':'+u.id;
const validAmount=n=>Number.isInteger(n)&&n>=1&&n<=100000;
function pendingGrant(key){
  const raw=sessionStorage.getItem(key);
  if(raw===null)return null;
  const item=JSON.parse(raw);
  if(!validAmount(item?.amount)||typeof item.requestId!=='string')throw Error();
  return item;
}
function grantDialog(u,trigger,update){
  if(!A.session||!A.profile?.canManageTitles||$('grant-dialog'))return;
  A.assertOwner();
  const key=grantKey(u),dialog=node('dialog','grant-dialog');
  dialog.id='grant-dialog';
  dialog.setAttribute('aria-labelledby','grant-heading');
  dialog.innerHTML=`
    <form>
      <h2 id="grant-heading">授予积分</h2>
      <div class="grant-target">
        <strong id="grant-name"></strong>
        <span>登录账号 <bdi id="grant-login"></bdi></span>
        <span id="grant-uid"></span>
      </div>
      <label id="grant-field" for="grant-amount">授予数量
        <input type="text" id="grant-amount" inputmode="numeric" autocomplete="off" placeholder="1 至 100000 的整数" aria-describedby="grant-info">
      </label>
      <p id="grant-total" hidden></p>
      <p id="grant-info">可用积分和累计积分都会增加，等级随累计积分更新。</p>
      <p id="grant-message" role="alert"></p>
      <div class="grant-actions">
        <button type="button" id="grant-close">取消</button>
        <button type="submit" id="grant-review">核对授分</button>
        <button type="button" id="grant-confirm" hidden>确认授予</button>
      </div>
    </form>`;
  panel.append(dialog);
  const amount=$('grant-amount'),field=$('grant-field'),total=$('grant-total');
  const review=$('grant-review'),confirm=$('grant-confirm'),close=$('grant-close'),msg=$('grant-message');
  $('grant-name').textContent=u.nickname;
  $('grant-login').textContent=u.username;
  $('grant-uid').textContent='UID '+u.uid;
  let value,requestId=null;
  const retry='上次结果未确认。继续授分会完成同一笔发放，已到账的不会重复添加。';
  const storageError='无法保存或核对本次操作，请允许浏览器存储并刷新后再试。';
  function preview(n){
    value=n;
    field.hidden=review.hidden=true;
    total.hidden=confirm.hidden=false;
    total.textContent='+'+n.toLocaleString()+' 积分';
    close.textContent=requestId?'稍后':'返回修改';
    confirm.textContent=requestId?'继续授分':'确认授予';
    msg.textContent=requestId?retry:'';
    close.focus();
  }
  close.onclick=()=>{
    if(confirm.hidden||requestId)return dialog.close();
    field.hidden=review.hidden=false;
    total.hidden=confirm.hidden=true;
    close.textContent='取消';
    msg.textContent='';
    amount.focus();
  };
  dialog.onclose=()=>dialog.remove();
  dialog.oncancel=e=>{if(close.disabled)e.preventDefault();};
  dialog.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    if(review.hidden||review.disabled)return;
    const s=amount.value.trim();
    if(!/^[0-9]+$/.test(s)||!validAmount(Number(s))){
      msg.textContent='请输入 1 至 100000 的整数。';
      amount.focus();
      return;
    }
    preview(Number(s));
  };
  confirm.onclick=async e=>{
    if(e.detail>1||confirm.hidden||confirm.disabled||!dialog.open)return;
    if(!A.session||!A.profile?.canManageTitles)return clear();
    A.assertOwner();
    try{
      const saved=pendingGrant(key);
      if((saved?.requestId||null)!==requestId||(saved&&saved.amount!==value)){
        msg.textContent='待确认的记录已变更，请刷新页面。';
        return;
      }
      if(!requestId){
        const id=crypto.randomUUID();
        sessionStorage.setItem(key,JSON.stringify({requestId:id,amount:value}));
        requestId=id;
      }
    }catch{msg.textContent=storageError;return;}
    confirm.disabled=close.disabled=true;
    confirm.textContent='正在授予…';
    msg.textContent='';
    trigger.textContent='继续授分';
    let result;
    try{
      result=await A.request('/v1/admin/points',{
        method:'POST',body:JSON.stringify({requestId,userId:u.id,amount:value})
      });
      A.assertOwner();
      if(!dialog.open)return;
      if(result.requestId!==requestId||result.userId!==u.id||result.amount!==value||
          !Number.isSafeInteger(result.profile?.balance)||!Number.isSafeInteger(result.profile.lifetimePoints))throw Error();
    }catch(err){
      if(!dialog.open)return;
      if(err.identityChanged||err.status===401||err.status===403)return clear();
      if([400,404,409,422].includes(err.status)){
        sessionStorage.removeItem(key);
        trigger.textContent='授予积分';
        confirm.hidden=true;
        close.textContent='关闭';
        msg.textContent=err.message;
      }else preview(value);
      return;
    }finally{confirm.disabled=close.disabled=false;}
    sessionStorage.removeItem(key);
    trigger.textContent='授予积分';
    confirm.hidden=true;
    $('grant-heading').textContent=result.replayed?'已核实到账':'积分已到账';
    $('grant-info').textContent='当前可用 '+result.profile.balance.toLocaleString()+' 积分';
    close.textContent='完成';
    close.focus();
    update(result.profile);
    if(A.owner===u.id){
      A.updateProfile(result.profile);
      window.dispatchEvent(new Event('pet-points-granted'));
    }
  };
  dialog.showModal();
  try{
    const pending=pendingGrant(key);
    if(pending){
      requestId=pending.requestId;
      preview(pending.amount);
    }
  }catch{
    field.hidden=review.hidden=true;
    msg.textContent=storageError;
  }
}

function memberCard(u){
  const card=node('article','member-card'),head=node('div','member-heading'),identity=node('div','member-identity');
  identity.append(node('h3','',u.nickname),node('p','pet-account-muted','登录用户名：'+u.username));
  const rank=node('span','forum-rank member-rank','Lv.'+u.level);rank.dataset.level=u.level;head.append(identity,rank);
  if(u.role==='owner')head.append(node('span','member-role','站长权限'));card.append(head);
  const labels=node('div','member-titles');labels.append(node('span','pet-account-muted','当前称号：'),u.equippedTitle?titleBadge(u.equippedTitle):node('span','pet-account-muted','未佩戴'));card.append(labels);
  const stats=node('dl','member-stats');for(const [name,value] of [['可用积分',u.balance],['历史积分',u.lifetimePoints],['累计登录',u.loginDays+' 天'],['连续登录',u.streak+' 天']]){const cell=node('div');cell.append(node('dt','',name),node('dd','',value.toLocaleString()));stats.append(cell);}card.append(stats);
  const times=node('div','member-times');times.append(node('span','','注册：'+date(u.registeredAt)),node('span','','最近登录日期：'+(u.lastLoginDate||'暂无记录')));card.append(times);
  const details=node('details','member-details');details.append(node('summary','','更多资料与存档概况'));details.append(node('p','member-id','用户 ID：'+u.id));
  const owned=node('div','member-titles');owned.append(node('span','pet-account-muted','已获称号：'));if(u.titles.length)owned.append(...u.titles.map(titleBadge));else owned.append(node('span','pet-account-muted','暂无'));details.append(owned);
  const saves=node('ul','member-saves');if(!u.saves.length)saves.append(node('li','','暂无云端学习记录或游戏存档'));else for(const s of u.saves)saves.append(node('li','',(modules[s.module]||s.module)+' · 版本 '+s.version+' · '+date(s.updated)));details.append(saves);card.append(details);
  const manage=node('button','member-manage','管理称号');manage.type='button';manage.onclick=()=>{A.assertOwner();$('title-username').value=u.username;$('find-user-form').requestSubmit();$('title-admin').scrollIntoView({behavior:'smooth',block:'start'});};
  const actions=node('div','member-actions'),grant=node('button','member-grant','授予积分');
  grant.type='button';
  try{if(pendingGrant(grantKey(u)))grant.textContent='继续授分';}catch{}
  grant.onclick=()=>grantDialog(u,grant,profile=>{
    const amounts=stats.querySelectorAll('dd');
    amounts[0].textContent=profile.balance.toLocaleString();
    amounts[1].textContent=profile.lifetimePoints.toLocaleString();
    rank.dataset.level=profile.level;
    rank.textContent='Lv.'+profile.level;
    if(!card.isConnected)load();
  });
  actions.append(grant,manage);card.append(actions);return card;
}
function clear(){generation++;loaded=false;$('grant-dialog')?.close();panel.hidden=true;$('member-list').replaceChildren();$('members-summary').textContent='';$('members-message').textContent='';}
async function load(){
  if(!A.session||!A.profile?.canManageTitles){clear();return;}
  const run=++generation,requestedPage=page,requestedQuery=query;
  $('members-message').textContent='正在读取会员资料…';$('members-prev').disabled=true;$('members-next').disabled=true;
  try{
    A.assertOwner();const result=await A.request('/v1/admin/users?q='+encodeURIComponent(requestedQuery)+'&page='+requestedPage);
    if(run!==generation)return;A.assertOwner();
    const pages=Math.max(1,Math.ceil(result.total/result.pageSize));if(page>pages){page=pages;return load();}
    $('member-list').replaceChildren(...result.users.map(memberCard));if(!result.users.length)$('member-list').append(node('p','members-empty',query?'没有找到匹配的会员。':'还没有注册会员。'));
    $('members-summary').textContent='已注册 '+result.registeredTotal+' 人'+(query?' · 匹配 '+result.total+' 人':'')+' · 第 '+page+' / '+pages+' 页';
    $('members-prev').disabled=page<=1;$('members-next').disabled=page>=pages;$('members-message').textContent='';loaded=true;
  }catch(e){if(run!==generation)return;$('member-list').replaceChildren();$('members-summary').textContent='';$('members-message').textContent=e.message+' 可点击刷新重试。';loaded=false;}
}
function permission(){if(A.session&&A.profile?.canManageTitles){panel.hidden=false;if(!loaded)load();}else clear();}
$('members-search').onsubmit=e=>{e.preventDefault();query=$('members-query').value.trim();page=1;load();};
$('members-reset').onclick=()=>{$('members-query').value='';query='';page=1;load();};
$('members-refresh').onclick=()=>load();$('members-prev').onclick=()=>{page--;load();};$('members-next').onclick=()=>{page++;load();};
window.addEventListener('pet-account-profile',permission);
window.addEventListener('pet-account-session',clear);
window.addEventListener('storage',e=>{if(e.key==='pet234:session:v1'){clear();}});
await A.ready;permission();
