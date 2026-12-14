const $=id=>document.getElementById(id),A=window.PetAccount,dialog=document.querySelector('dialog'),input=document.querySelector('textarea');
const places=['渡月津','问心阶','藏灯阁','倒悬海','归墟井','无岁天门'],realms=['凡身','引气','筑基','金丹','元婴','化神'];
const types=['问道','修行','结缘','探秘'];
let version=0,root=0,s,busy=false;
function info(title,body){
 document.querySelector('h2').textContent=title;$('detail').textContent=body;dialog.showModal();dialog.scrollTop=0;
}
$('rules').onclick=()=>info('修仙长生 · 游玩说明',[
 '每幕四回，共六幕。选择推荐行动，或直接输入对白与行动。每回由 DeepSeek 续写，内容为虚构。',
 '问道积累悟性，修行提升修为，结缘增加亲近，探秘寻找线索。灵根对应的行动额外增加 2 修为，每 40 修为进一境。',
 '天门将在进入最后一回时，根据线索、悟性、羁绊与境界决定命途。四种结局可以重开探索。',
 '每账号每天最多 30 次生成，全站每天 300 次，北京时间零点刷新。请求发出即计次，不扣站内积分。开局、查阅行记不计次。',
 '道号、行动和相关前情会发送给 DeepSeek。请勿填写隐私。每回自动保存到当前账号，重开将覆盖当前旅程。'
].join('\n\n'));
$('profile').onclick=()=>info(s.name+' · '+s.root+'灵根','修为 '+s.xp+'　悟性 '+s.insight+'　线索 '+s.clues+'\n\n'+['陆照雪 · 摆渡人','白砚 · 少年账房','燕九 · 守灯人'].map((n,i)=>n+'　亲近 '+s.bonds[i]).join('\n')+'\n\n'+places.map((place,i)=>(i<=Math.floor(s.turn/4)?'◆ ':'◇ ')+place).join('　'));
$('history').onclick=()=>info('行记',s.log.map((r,i)=>(i?'第 '+i+' 回　'+r.action:'楔子')+'\n'+r.story).reverse().join('\n\n'));
function pick(i){root=i;[...$('roots').children].forEach((b,j)=>{b.classList.toggle('chosen',i===j);b.onclick=()=>pick(j)})}
pick(0);
function draw(left){
 $('entry').hidden=true;$('landing').hidden=!!s;$('play').hidden=!s;$('setup').hidden=!!s;
 if(!s)return;
 const r=s.log.at(-1);
 $('profile').textContent=s.name+' · '+realms[Math.min(5,Math.floor(s.xp/40))]+' '+s.xp+' ›';
 $('chapter').textContent=s.ending||places[Math.max(0,Math.floor((s.turn-1)/4))]+'　·　'+(s.turn?'第 '+s.turn+' 回':'楔子');
 $('action').textContent=r.action?'你 · '+r.action:'';
 $('story').textContent=r.story;$('gain').textContent=r.delta||'';
 $('choices').replaceChildren();
 s.options.forEach((o,i)=>{
  const b=document.createElement('button'),tag=document.createElement('b');tag.textContent=types[i];b.append(tag,o);
  b.onclick=()=>send({choice:i});$('choices').append(b)
 });
 $('free').hidden=!!s.ending;
 $('quota').textContent='已存云端　·　今日个人剩余 '+left+' 次　·　行程 '+s.turn+'/24';
 window.scrollTo(0,0);
}
async function send(body){
 if(busy)return;
 busy=true;$('retry').hidden=true;
 $('notice').textContent=body?'正在续写，请稍候…':'';
 $('notice').scrollIntoView({block:'nearest'});
 const buttons=[...document.querySelectorAll('#choices button,#free button,#again,#begin')];
 buttons.forEach(b=>b.disabled=true);
 try{
  const data=await A.request('/v1/tavern',body?{method:'POST',body:JSON.stringify({...body,version}),timeoutMs:55000}:{});
  version=data.version;s=data.game;draw(data.left);$('notice').textContent='';if(body)input.value='';
 }catch(e){
  $('notice').textContent=e.message||'未能连接酒馆，请重新读取进度';$('retry').hidden=false;
  if(!s)$('entry').textContent='';$('retry').scrollIntoView({block:'nearest'});
 }finally{busy=false;buttons.forEach(b=>b.disabled=false)}
}
$('retry').onclick=()=>send();
$('begin').onclick=()=>{const name=$('hero').value.trim();if(!name)return $('hero').focus();if(!s||confirm('确定覆盖这段旅程及行记？'))send({name,root})};
$('again').onclick=()=>{$('landing').hidden=false;$('play').hidden=true;$('setup').hidden=false;$('entry').hidden=false;$('entry').replaceChildren();const b=document.createElement('button');b.textContent='返回原旅程';b.onclick=()=>send();$('entry').append(b)};
$('free').onsubmit=e=>{e.preventDefault();if(input.value.trim())send({action:input.value.trim()})};
await A.ready;
if(A.session)await send();
else $('entry').innerHTML='<a class="gold" href="../account.html">登录后入馆　→</a><small>登录后从游戏大厅进入万象酒馆。道号和行动会发送给 DeepSeek，请勿填写隐私。</small>';
