import {parseRecord} from './vocabulary-core.mjs?v=calendar3';
import {dayKey as beijingDay} from './chinese-core.mjs?v=1';

const account = window.PetAccount;
const panel = document.querySelector('#study-resume');
const list = document.querySelector('#resume-tasks');
const english = {cet4:'四级', cet6:'六级', zhongkao:'中考', gaokao:'高考'};
const chinese = {changsha:'长沙中考', gaokao:'高考'};
const modules = [...Object.keys(english).map(b=>'vocab-'+b), ...Object.keys(chinese).map(b=>'chinese-'+b), 'spanish'];
let summary = null;
let refreshInFlight = null;
let frame = 0;

function parse(raw) {
  try { return JSON.parse(raw); } catch { return null; }
}
function data(moduleName) {
  if (!account.session) return account.guestData(moduleName);
  const state = account.read(moduleName);
  return state.conflict ? {} : state.data;
}
function validGroup(group) {
  return group?.v === 3 && Array.isArray(group.items) && group.items.length <= 20 &&
    Number.isInteger(group.index) && group.index >= 0 && group.index < group.items.length &&
    ['question','feedback','detail'].includes(group.phase);
}
function vocabularyTask(book, now) {
  const progress = data('vocab-'+book);
  const prefix = 'pet234:vocab:v1:'+book+':';
  const review = parse(progress[prefix+'session-v3:review']);
  const fresh = parse(progress[prefix+'session-v3:new']);
  const due = Object.entries(progress).filter(([key, raw])=>
    key.startsWith(prefix+'word:') && parseRecord(raw)?.due <= now).length;
  const mode = due || validGroup(review) ? 'review' : 'new';
  const group = mode === 'review' ? review : fresh;
  if (!due && !validGroup(group)) return null;
  return {title:english[book]+'英语', description:due ? due+' 个词到期' :
    (mode === 'new' ? '继续新学' : '继续复习')+' · 第 '+(group.index+1)+'/'+group.items.length+' 词',
    href:'./vocabulary.html?book='+book+'&practice='+mode, priority:mode === 'review' ? 1 : 4};
}
function poetryTask(book, today) {
  const progress = parse(data('chinese-'+book)['pet234:chinese:v1:'+book+':state']);
  const group = progress?.session;
  const draft = Array.isArray(group?.ids) && Number.isInteger(group.cursor) &&
    group.ids[group.cursor] && group.ids[group.cursor] === group.segment;
  const due = Object.values(progress?.records || {}).filter(r=>r?.due && r.due <= today).length;
  if (!draft && !due) return null;
  const detail = group?.draft?.trim?.() ? '续写草稿' : '继续默写';
  return {title:chinese[book]+'古诗文', description:draft ?
    detail+' · 本组第 '+(group.cursor+1)+'/'+group.ids.length+' 段' : due+' 段到期',
    href:'./chinese.html?book='+book+'&practice='+(draft?'draft':'review'), priority:draft ? 2 : 4};
}
function spanishTask() {
  const progress = parse(data('spanish')['pet234:spanish:v1:vamos-courses:progress']);
  if (!progress || !Number.isInteger(progress.last) || progress.last<1 || progress.last>26) return null;
  const done = week=>Boolean(progress.lessons?.['week/'+week]?.done);
  let week = progress.last;
  if (done(week)) {
    week = Array.from({length:26},(_,i)=>i+1).find(n=>!done(n));
    if (!week) return null;
  }
  return {title:'西语学习', description:'学习第 '+week+' 周', href:'./spanish/#week/'+week, priority:5};
}
function render() {
  frame = 0;
  try {
    account.assertOwner();
    const now = new Date(), today = beijingDay(now);
    const tasks = [...Object.keys(english).map(book=>vocabularyTask(book,+now)),
      ...Object.keys(chinese).map(book=>poetryTask(book,today)), spanishTask()].filter(Boolean);
    if (account.session && summary?.day === today && summary.dueCount > 0) {
      tasks.push({title:'今日错题', description:'还剩 '+summary.dueCount+' 道待重做',
        href:'./mistakes/?v=practice1#today', priority:3});
    }
    const links = tasks.sort((a,b)=>a.priority-b.priority).map(task=>{
      const row = document.createElement('li'), link = document.createElement('a');
      const title = document.createElement('strong'), detail = document.createElement('span');
      title.textContent = task.title;
      detail.textContent = task.description+' →';
      link.href = task.href;
      link.append(title, detail);
      row.append(link);
      return row;
    });
    list.replaceChildren(...links);
    panel.hidden = !links.length;
  } catch {
    // A changed identity or inaccessible browser storage must never expose stale tasks.
    panel.hidden = true;
    list.replaceChildren();
  }
}
function scheduleRender() {
  if (!frame) frame = requestAnimationFrame(render);
}
async function refreshSummary() {
  if (!account.session || refreshInFlight) return;
  refreshInFlight = account.request('/v1/solve/book/review/summary',{timeoutMs:8000});
  try { summary = await refreshInFlight; }
  catch { summary = null; }
  finally { refreshInFlight = null; scheduleRender(); }
}
render();
if (account.session) {
  account.ready.then(async ()=>{
    account.assertOwner();
    refreshSummary();
    await Promise.allSettled(modules.map(moduleName=>account.open(moduleName)));
    scheduleRender();
  }).catch(scheduleRender);
}
window.addEventListener('storage', scheduleRender);
window.addEventListener('pet-account-data', scheduleRender);
window.addEventListener('pet-account-session', ()=>{summary = null; render();});
function revisit() { scheduleRender(); refreshSummary(); }
window.addEventListener('pageshow', event=>{if(event.persisted) revisit();});
document.addEventListener('visibilitychange', ()=>{if(!document.hidden) revisit();});
let lastDay = beijingDay();
setInterval(()=>{
  if (document.hidden) return;
  const day = beijingDay();
  if (day !== lastDay) { lastDay = day; revisit(); }
},60000);
