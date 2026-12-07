import {compare,normalize,dayKey,schedule,challenge} from './chinese-core.mjs?v=1';
const $=id=>document.getElementById(id),A=window.PetAccount;
let book='changsha',catalog,store,prefix,state,flat=[],queue=[],cursor=0,current,ticket=null,hadErrors=false,passed=false,month=dayKey().slice(0,7),calendar=null,typo=null,selected=-1,busy=false,opening=0,visibleWorks=12;
const note=text=>$('notice').textContent=text;
const api=(path,data)=>A.request('/v1/chinese/'+path,data?{method:'POST',body:JSON.stringify(data)}:{});
function persist(){store.setItem(prefix+'state',JSON.stringify(state));}
function localCount(day){return new Set(state.activity[day]||[]).size;}
function renderCalendar(){
  $('month').textContent=month;$('calendar').replaceChildren();
  for(const label of ['一','二','三','四','五','六','日']){const s=document.createElement('small');s.textContent=label;$('calendar').append(s);}
  const [y,m]=month.split('-').map(Number),start=(new Date(y,m-1,1).getDay()+6)%7,days=new Date(y,m,0).getDate();
  for(let i=0;i<start;i++)$('calendar').append(document.createElement('span'));
  for(let i=1;i<=days;i++){const day=month+'-'+String(i).padStart(2,'0'),entry=calendar?.month===month?calendar.days[day]:null,count=Math.max(entry?.count||0,localCount(day)),b=document.createElement('button'),s=document.createElement('small');b.textContent=i;s.textContent=entry?.reward?'+'+entry.reward+' 分':count?count+' 段':'';b.append(s);b.classList.toggle('done',!!count);b.classList.toggle('today',day===dayKey());b.setAttribute('aria-label',day+'，'+count+'段');b.onclick=()=>{$('day-detail').textContent=day+' · 完成 '+count+' 个不同段落'+(entry?.reward?' · 获得 '+entry.reward+' 积分':'');};$('calendar').append(b);}
  $('reward').textContent=A.session?(calendar?`今日已核验 ${calendar.todayCount} / 3 段 · ${calendar.awarded?'已获得 '+calendar.todayReward+' 积分':'达标可得 '+calendar.requiredReward+' 积分'} · 连续 ${calendar.streak} 天`:'联网后显示账户打卡与积分；本机练习记录已保留。'):'游客学习记录保存在本机。登录账号后，完成 3 段默写可获得积分。';
}
async function refreshCalendar(){if(A.session){try{calendar=await api('calendar?month='+month);}catch(e){note('暂时无法获取云端打卡：'+e.message);}}renderCalendar();}
function render(){
  const today=dayKey(),newToday=Object.values(state.records).filter(r=>r.first===today).length;
  $('new-count').textContent=`今日新学 ${newToday} / ${state.goal} 段 · 尚有 ${flat.filter(s=>!state.records[s.id]).length} 段`;
  $('review-count').textContent=flat.filter(s=>state.records[s.id]?.due<=today).length+' 段等待复习';
  const q=$('search').value.trim();$('library').replaceChildren();
  const matches=catalog.articles.filter(a=>!q||(a.title+a.author+a.segments.map(s=>s.text).join('')).includes(q));$('more-works').hidden=matches.length<=visibleWorks;for(const a of matches.slice(0,visibleWorks)){const row=document.createElement('div');row.className='work';const info=document.createElement('div'),title=document.createElement('strong'),small=document.createElement('small'),button=document.createElement('button');title.textContent=a.title;small.textContent=`${a.author} · ${a.group} · ${a.segments.filter(s=>state.records[s.id]).length}/${a.segments.length} 段`;info.append(title,small);button.textContent='练习';button.onclick=()=>begin(a.segments.map(s=>s.id),'自由练习');row.append(info,button);$('library').append(row);}
  if(!$('library').children.length)$('library').textContent='没有找到匹配篇目。';
  $('mistakes').replaceChildren();const errors=Object.entries(state.errors).slice(-30).reverse();
  for(const [id,item] of errors){const s=flat.find(s=>s.id===id);if(!s)continue;const row=document.createElement('div');row.className='work';const text=document.createElement('span'),b=document.createElement('button');text.textContent=s.title+' · '+item.items.join('；')+(item.fixed?'（已改正）':'');b.textContent='再练';b.onclick=()=>begin([id],'易错回顾');row.append(text,b);$('mistakes').append(row);}
  if(!errors.length)$('mistakes').textContent='认真写下每个字。出现的错字、漏字和多字会记录在这里。';renderCalendar();
}
async function loadBook(value,practice=null){const load=++opening;book=value;visibleWorks=12;note('正在打开背诵册…');$('book').disabled=true;$('dashboard').inert=true;try{
  const [data,storage]=await Promise.all([fetch('./assets/chinese/'+book+'.json').then(r=>{if(!r.ok)throw Error('篇目加载失败');return r.json();}),A.open('chinese-'+book)]);if(load!==opening)return;
  catalog=data;store=storage;prefix='pet234:chinese:v1:'+book+':';let saved;try{saved=JSON.parse(store.getItem(prefix+'state'));}catch{}state={records:{},errors:{},activity:{},goal:3,...saved};flat=catalog.articles.flatMap(a=>a.segments.map(s=>({...s,title:a.title,author:a.author,source:a.source,total:a.segments.length})));
  $('goal').value=state.goal;$('scope').textContent=catalog.scope+' '+catalog.notice;render();note('原文已就绪，学习记录自动保存。');
  document.querySelector('.resume')?.remove();if(state.session?.ids?.length){const b=document.createElement('button');b.className='resume';b.textContent='继续上次未完成的练习 →';b.onclick=()=>{if(state.session)begin(state.session.ids,state.session.mode,state.session.cursor);else b.remove();};$('dashboard').prepend(b);}
  if(practice&&state.session?.ids?.length)begin(state.session.ids,state.session.mode,state.session.cursor);
  else if(practice==='review')$('review').click();
  await refreshCalendar();
}catch(e){note('打开失败：'+e.message+'，请刷新重试。');}finally{$('book').disabled=false;$('dashboard').inert=false;}}
function begin(ids,mode,start=0){if(busy)return;queue=ids.filter(id=>flat.some(s=>s.id===id));if(!queue.length){note(mode==='今日复习'?'今天没有到期段落，可以自由选择篇目温习。':'今日新学目标已完成，可调整目标或从书架自由练习。');return;}cursor=Math.min(start,queue.length-1);$('segment-select').replaceChildren();queue.forEach((id,i)=>{const item=flat.find(s=>s.id===id),o=document.createElement('option');o.value=i;o.textContent=(i+1)+'. '+item.title+' · 第 '+item.number+' 段';$('segment-select').append(o);});$('mode').textContent=mode;$('dashboard').hidden=true;$('practice').hidden=false;openSegment();$('practice').scrollIntoView({behavior:'smooth',block:'start'});}
function saveSession(){state.session={ids:queue,cursor,mode:$('mode').textContent,draft:$('answer').value,segment:current.id,hadErrors};persist();}
async function openSegment(){$('segment-select').value=cursor;current=flat.find(s=>s.id===queue[cursor]);const draft=state.session?.segment===current.id?state.session.draft:'';hadErrors=state.session?.segment===current.id?!!state.session.hadErrors:false;passed=false;ticket=null;
  $('title').textContent=current.title;$('author').textContent=current.author+' · 第 '+current.number+' / '+current.total+' 段';$('position').textContent=(cursor+1)+' / '+queue.length;$('answer').value=draft||'';$('original').textContent=current.text;$('original').hidden=$('mode').textContent==='今日复习';$('toggle-original').textContent=$('original').hidden?'显示原文':'遮住原文，开始默写';$('feedback').replaceChildren();$('next').hidden=true;$('check').hidden=false;$('typo').hidden=true;$('dictation').hidden=false;saveSession();
  if(A.session){const id=current.id;try{const result=await api('start',{book,segment:id});if(current.id===id)ticket=result.ticket;}catch(e){note('可以继续默写；联网核验后才会计入账户打卡。'+e.message);}}
}
function diff(result){$('feedback').replaceChildren();const p=document.createElement('p');p.textContent=result.correct?'本段默写正确。':`发现 ${result.errors} 处差异：红色为错字，黄色为漏字，紫色划线为多字。修改输入后可再次检查。`;$('feedback').append(p);const line=document.createElement('div');line.className='diff';for(const op of result.ops){const s=document.createElement('span');s.className=op.type;s.textContent=op.type==='wrong'?op.actual+'→'+op.expected:op.type==='missing'?'〔'+op.expected+'〕':op.actual;s.title=op.type==='same'?'正确':op.type==='missing'?'漏字':op.type==='extra'?'多字':'错字';line.append(s);}$('feedback').append(line);}
async function check(){if(busy||passed)return;busy=true;$('check').disabled=true;try{const result=compare(current.text,$('answer').value);diff(result);if(!result.correct){hadErrors=true;state.errors[current.id]={items:result.ops.filter(o=>o.type!=='same').map(o=>o.type==='wrong'?o.actual+'→'+o.expected:o.type==='missing'?'漏写 '+o.expected:'多写 '+o.actual),fixed:false};saveSession();return;}
  let verified=false;
  if(A.session){try{if(!ticket)ticket=(await api('start',{book,segment:current.id})).ticket;let response;try{response=await api('check',{ticket,answer:$('answer').value});}catch(e){if(e.status!==409)throw e;ticket=(await api('start',{book,segment:current.id})).ticket;response=await api('check',{ticket,answer:$('answer').value});}if(!response.correct)throw Error('云端原文版本已更新，请刷新后再练习');verified=true;calendar=response.calendar;A.updateProfile(response.profile);note(response.reward.awarded?'今日语文打卡完成，账户 +'+response.reward.amount+' 积分！':'本段已通过云端核验，今日完成 '+calendar.todayCount+' 段。');}catch(e){note('默写正确，已保存在本机；积分尚未核验：'+e.message+'。保持本段，联网后再次点击检查可重试。');}}
  const today=dayKey(),old=state.records[current.id];if(old?.last!==today)state.records[current.id]={...schedule(old,hadErrors,today),first:old?.first||today};
  state.activity[today]=[...new Set([...(state.activity[today]||[]),normalize(current.text)])];if(state.errors[current.id])state.errors[current.id].fixed=true;persist();passed=verified||!A.session;$('next').hidden=false;if(passed)$('check').hidden=true;
}catch(e){note(e.message);}finally{busy=false;$('check').disabled=false;}}
$('check').onclick=check;$('answer').oninput=()=>{passed=false;$('check').hidden=false;$('next').hidden=true;saveSession();};
$('next').onclick=()=>{if(busy)return;if(cursor+1<queue.length){cursor++;state.session=null;openSegment();}else{state.session=null;persist();leave();note('本组练习完成。下次复习时间已安排好。');}};
function leave(){if(busy)return;$('practice').hidden=true;$('dashboard').hidden=false;render();refreshCalendar();}
$('leave').onclick=leave;$('toggle-original').onclick=()=>{$('original').hidden=!$('original').hidden;$('toggle-original').textContent=$('original').hidden?'显示原文':'遮住原文，开始默写';};
$('new').onclick=()=>{const learned=Object.values(state.records).filter(r=>r.first===dayKey()).length;begin(flat.filter(s=>!state.records[s.id]).slice(0,Math.max(0,state.goal-learned)).map(s=>s.id),'新学默写');};
$('review').onclick=()=>begin(flat.filter(s=>state.records[s.id]?.due<=dayKey()).map(s=>s.id),'今日复习');
$('book').onchange=()=>loadBook($('book').value);$('goal').onchange=()=>{state.goal=Math.max(1,Math.min(50,Math.floor(Number($('goal').value)||3)));$('goal').value=state.goal;persist();render();};$('search').oninput=()=>{visibleWorks=12;render();};$('more-works').onclick=()=>{visibleWorks+=12;render();};$('segment-select').onchange=()=>{if(busy){$('segment-select').value=cursor;return;}cursor=Number($('segment-select').value);openSegment();};
function changeMonth(delta){const [y,m]=month.split('-').map(Number),date=new Date(y,m-1+delta,1);if(date.getFullYear()<2000||date.getFullYear()>2099)return;month=date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0');calendar=null;renderCalendar();refreshCalendar();}
$('prev-month').onclick=()=>changeMonth(-1);$('next-month').onclick=()=>changeMonth(1);
$('typo-mode').onclick=()=>{typo=challenge(current.text);if(!typo){note('本段暂不适合生成错字题，请继续默写。');return;}selected=-1;$('original').hidden=true;$('toggle-original').textContent='显示原文';$('dictation').hidden=true;$('typo').hidden=false;$('replacement').value='';$('typo-feedback').textContent='';$('typo-text').replaceChildren();typo.chars.forEach((c,i)=>{const b=document.createElement('button');b.textContent=c;b.setAttribute('aria-label','第 '+(i+1)+' 字 '+c);b.onclick=()=>{selected=i;for(const button of $('typo-text').children)button.classList.remove('selected');b.classList.add('selected');$('replacement').focus();};$('typo-text').append(b);});};
$('typo-check').onclick=()=>{$('typo-feedback').textContent=selected===typo.index&&normalize($('replacement').value)===normalize(typo.expected)?'找对了！回到默写，完整写下本段即可参加打卡。':'还不正确，请检查选中的字和修改后的字。';};$('back-dictation').onclick=()=>{$('typo').hidden=true;$('dictation').hidden=false;};
const entry=new URL(location.href), entryBook=entry.searchParams.get('book'), task=entry.searchParams.get('practice');
if(['changsha','gaokao'].includes(entryBook))book=entryBook;
$('book').value=book;
const practice=['draft','review'].includes(task)?task:null;
if(practice){entry.searchParams.delete('practice');history.replaceState(history.state,'',entry);}
await A.ready;await loadBook(book,practice);
