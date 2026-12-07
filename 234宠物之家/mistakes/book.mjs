import {grades, types, subjects} from './tags.mjs?v=1';
import {renderQuestion} from '../solve/answer.mjs?v=word1';
import {setupPractice, showSolution} from './practice.mjs?v=1';

const $ = id => document.getElementById(id);
const account = window.PetAccount;
const list = $('list'), all = $('all'), detail = $('detail');
const ids = new Set(), pageSize = 12, exportLimit = 100;
const byId = id => '/' + encodeURIComponent(id);
const jpeg = base64 => 'data:image/jpeg;base64,' + base64;
const filters = ['grade', 'subject', 'type'];
let offset = 0, query, searchNo = 0, opened, deleting = false, exporting = false, downloadURL, locked = false;

function element(tag, name, text) {
  const el = document.createElement(tag);
  if (name) el.className = name;
  if (text) el.textContent = text;
  return el;
}

function options(id, values) {
  const select = $(id), previous = select.value;
  select.options.length = 1;
  for (const value of new Set([...values, previous])) {
    if (value) select.add(new Option(value, value));
  }
  select.value = previous;
}
options('grade', grades);
$('grade').add(new Option('未设年级', '不限年级'));
options('type', types);
options('subject', subjects);

function welcome(guest) {
  $('book').hidden = true;
  $('welcome').hidden = false;
  $('welcome-title').textContent = guest ? '登录查看错题本' : '还没有错题';
  $('welcome-note').hidden = $('start').hidden = guest;
  $('login').hidden = !guest;
}

function lock() {
  locked = true;
  notebook.clear();
  searchNo++;
  detail.close();
  clearDetail();
  ids.clear();
  query = null;
  list.replaceChildren();
  $('filters').reset();
  $('subject').options.length = 1;
  $('page-number').textContent = $('count').textContent = '';
  selectionChanged();
  welcome(true);
}
function ownsPage() {
  if (locked) return false;
  try {
    account?.assertOwner?.();
    if (account?.session) return true;
  } catch { /* The login changed while this page was open. */ }
  lock();
  return false;
}
window.addEventListener('pet-account-session', lock);
window.addEventListener('storage', e => {
  if (e.key === null || e.key === 'pet234:session:v1') ownsPage();
});
window.addEventListener('pageshow', e => {
  if (e.persisted && ownsPage()) search(offset);
});

async function request(path, body) {
  if (!ownsPage()) throw Error();
  try {
    const result = await account.request('/v1/solve/book' + path, body === undefined
      ? {} : {method:'POST', body:JSON.stringify(body)});
    if (!ownsPage()) throw Error();
    return result;
  } catch (err) {
    if (err.identityChanged || err.status === 401) lock();
    if (!err.status) throw Error('无法连接错题本，请检查网络后重试。');
    throw err;
  }
}

function progress(text = '') {
  $('progress').hidden = !text;
  $('progress').textContent = text;
}
function updateSelection() {
  const boxes = list.querySelectorAll('input');
  let checked = 0;
  for (const box of boxes) {
    box.checked = ids.has(box.value);
    box.closest('article').classList.toggle('checked', box.checked);
    box.disabled = exporting;
    if (box.checked) checked++;
  }
  all.checked = Boolean(checked && checked === boxes.length);
  all.indeterminate = Boolean(checked && !all.checked);
  all.disabled = $('clear').disabled = exporting;
  $('remove').disabled = exporting || deleting;
  $('clear').hidden = !ids.size;
  $('page-pick').hidden = !boxes.length;
  $('selected-count').textContent = ids.size ? '已选 ' + ids.size + ' 题' : '勾选题目';
  $('export').disabled = exporting || deleting || !ids.size;
  $('tools').hidden = !boxes.length && !ids.size;
}
function selectionChanged() {
  if (downloadURL) URL.revokeObjectURL(downloadURL);
  downloadURL = null;
  $('download').removeAttribute('href');
  $('download').hidden = true;
  $('export').hidden = false;
  progress();
  updateSelection();
}
function toggle(values, checked) {
  if (checked && ids.size + values.filter(id => !ids.has(id)).length > exportLimit) {
    progress('每份 Word 最多 100 题，请分批导出。');
    updateSelection();
    return;
  }
  for (const id of values) checked ? ids.add(id) : ids.delete(id);
  selectionChanged();
}
all.onchange = () => toggle(Array.from(list.querySelectorAll('input'), box => box.value), all.checked);
$('clear').onclick = () => { ids.clear(); selectionChanged(); };

function tags(container, item) {
  container.replaceChildren(...[item.subject, item.grade, item.type].filter(Boolean).map(t => element('span', '', t)));
}
function card(item, i) {
  const article = element('article'), title = element('div', 'title');
  const label = element('label', 'pick'), box = element('input');
  const number = '第 ' + (offset+i+1) + ' 题';
  box.type = 'checkbox';
  box.value = item.id;
  box.onchange = () => toggle([item.id], box.checked);
  label.append(box, number);
  title.append(label, element('time', '', new Date(item.created * 1000).toLocaleDateString('zh-CN')));
  const view = element('button', 'view');
  view.setAttribute('aria-label', number + '，查看题目与解析');
  if (item.question) {
    const preview = element('div', 'preview');
    renderQuestion(preview, item.question, 240);
    view.append(preview);
  } else {
    const photo = element('img', 'thumb');
    photo.alt = number;
    photo.src = jpeg(item.thumb);
    view.append(photo);
  }
  const meta = element('span', 'meta'), chips = element('span', 'tags');
  tags(chips, item);
  meta.append(chips, element('span', 'view-action', '查看解析 ›'));
  view.append(meta);
  view.onclick = () => review(item.id);
  article.append(title, view);
  return article;
}

async function search(start = 0) {
  if (!ownsPage()) return;
  const n = ++searchNo;
  offset = start;
  const filtered = Object.values(query).some(Boolean);
  $('book').hidden = false;
  $('welcome').hidden = true;
  $('reset').hidden = !filtered;
  $('pages').hidden = $('retry').hidden = true;
  $('count').textContent = '正在读取…';
  list.replaceChildren();
  updateSelection();
  try {
    const data = await request('/search', {...query, offset});
    if (n !== searchNo) return;
    const {items, total} = data;
    if (start && start >= total) return search(Math.max(0, Math.ceil(total / pageSize) - 1) * pageSize);
    options('subject', [...data.subjects, ...subjects]);
    if (!total && !filtered && !ids.size) return welcome(false);
    $('count').textContent = total ? '共 ' + total + ' 题' : '没有找到错题';
    list.replaceChildren(...items.map(card));
    $('pages').hidden = total <= pageSize;
    $('prev').disabled = start === 0;
    $('next').disabled = start + items.length >= total;
    $('page-number').textContent = (1 + start / pageSize) + ' / ' + Math.ceil(total / pageSize);
    updateSelection();
  } catch (err) {
    if (n !== searchNo) return;
    $('count').textContent = err.status ? err.message : '无法读取错题，请稍后重试。';
    $('retry').hidden = false;
  }
}
function applyFilters() {
  query = {q:$('q').value.trim()};
  for (const id of filters) {
    query[id] = $(id).value;
    $(id).toggleAttribute('data-active', Boolean(query[id]));
  }
  search();
}
for (const id of filters) $(id).onchange = applyFilters;
$('filters').onsubmit = e => { e.preventDefault(); applyFilters(); };
$('q').oninput = () => { if (!$('q').value && query?.q) applyFilters(); };
$('retry').onclick = () => search(offset);
$('reset').onclick = () => { $('filters').reset(); applyFilters(); };
for (const id of ['prev', 'next']) $(id).onclick = () => {
  $('filters').scrollIntoView();
  search(offset + (id === 'prev' ? -pageSize : pageSize));
};

function clearDetail() {
  opened = null;
  $('saved').hidden = true;
  $('tags').replaceChildren();
  $('image').removeAttribute('src');
  $('question').replaceChildren();
  $('answer').replaceChildren();
  $('detail-status').textContent = '';
}
$('close').onclick = () => detail.close();
detail.onclose = () => { if (!detail.open) clearDetail(); };
async function review(id) {
  clearDetail();
  const current = opened = {id};
  $('detail-status').textContent = '正在读取…';
  detail.showModal();
  detail.scrollTop = 0;
  try {
    const item = await request(byId(id));
    if (opened !== current || !detail.open) return;
    tags($('tags'), item);
    $('question').hidden = !item.question;
    $('image').hidden = Boolean(item.question);
    if (item.question) renderQuestion($('question'), item.question);
    else $('image').src = jpeg(item.image);
    showSolution($('answer'), item);
    $('detail-status').textContent = '';
    $('saved').hidden = false;
    $('remove').disabled = exporting || deleting;
  } catch (err) {
    if (opened === current) $('detail-status').textContent = err.message;
  }
}
$('remove').onclick = async () => {
  const current = opened;
  if (!current || exporting || deleting || !confirm('删除这道错题和解析？删除后无法恢复。')) return;
  deleting = true;
  updateSelection();
  try {
    await request(byId(current.id) + '/delete', {});
    if (ids.delete(current.id)) selectionChanged();
    if (opened?.id === current.id) detail.close();
    search(offset);
    notebook.refresh();
  } catch (err) {
    if (opened !== current) return;
    $('detail-status').textContent = err.message;
    detail.scrollTop = 0;
  } finally {
    deleting = false;
    updateSelection();
  }
};

// Fetch the question-only endpoint one at a time. The exporter never sees an
// answer, a tag or a question belonging to an unselected card.
$('export').onclick = async () => {
  if (!ownsPage() || exporting || !ids.size) return;
  exporting = true;
  updateSelection();
  progress();
  const button = $('export');
  button.textContent = '准备中…';
  try {
    const {createDocx} = await import('./docx.mjs?v=word1');
    const doc = createDocx();
    let i = 0;
    for (const id of ids) {
      button.textContent = '导出 ' + (++i) + '/' + ids.size;
      try {
        const item = await request(byId(id) + '/question');
        if (item.word) doc.addWord(item.word);
        else doc.add(item.image);
      } catch (err) {
        if (err.status !== 404) throw err;
        ids.delete(id);
        selectionChanged();
        search(offset);
        throw Error('有一道题已被移除，请检查选题后再导出。');
      }
    }
    if (!ownsPage()) return;
    downloadURL = URL.createObjectURL(doc.finish());
    const link = $('download');
    link.href = downloadURL;
    button.hidden = true;
    link.hidden = false;
    link.click();
  } catch (err) {
    if (!locked) progress(err instanceof TypeError ? '导出失败，请检查网络后重试。' : err.message);
  } finally {
    exporting = false;
    button.textContent = '导出 Word';
    updateSelection();
  }
};
$('download').onclick = e => { if (!ownsPage()) e.preventDefault(); };

const notebook = setupPractice(request, ownsPage, () => {
  $('filters').reset();
  applyFilters();
});
if (ownsPage()) {
  applyFilters();
  notebook.start();
}
