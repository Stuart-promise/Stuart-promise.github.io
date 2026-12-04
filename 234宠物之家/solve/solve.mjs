import {renderAnswer, renderQuestion} from './answer.mjs?v=word1';
import {grades, subjects, types} from '../mistakes/tags.mjs?v=1';

const $ = id => document.getElementById(id);
const account = window.PetAccount;
const picker = $('picker'), editor = $('editor'), result = $('result');
const stage = $('stage'), frame = $('frame'), photo = $('photo');
const solve = $('solve'), notice = $('notice');
let imageURL, selection, drag, busy = false;
const prices = {deepseek:5, gpt:5, hard:10};
let preferred = 'deepseek';
let model, loadingModels = false, attempt, submittedBox;
let question, saving = false;
let wordFragment, docURL;
const tags = $('tags'), form = $('tag-form'), subject = $('subject'), custom = $('custom-tag');
for (const name of grades) $('grade').add(new Option(name, name));
for (const name of subjects) subject.add(new Option(name, name));
subject.add(new Option('自定义标签…', 'custom'));
for (const name of types) {
  const label = document.createElement('label');
  const input = Object.assign(document.createElement('input'), {type:'radio', name:'kind', value:name, required:true});
  label.append(input, name);
  $('types').append(label);
}
subject.onchange = () => {
  custom.hidden = subject.value !== 'custom';
  custom.required = !custom.hidden;
  if (!custom.hidden) custom.focus();
};

function bookState(item) {
  question = item;
  $('add-book').hidden = !item;
  $('in-book').hidden = true;
  for (const input of $('types').querySelectorAll('input')) input.checked = false;
  if (tags.open) tags.close();
}

$('add-book').onclick = () => {
  if (!question || !account.session) return;
  $('tag-error').hidden = true;
  tags.showModal();
};
$('cancel-book').onclick = () => tags.close();
tags.oncancel = e => {if (saving) e.preventDefault();};
form.onsubmit = async e => {
  e.preventDefault();
  const current = question;
  if (saving || !current) return;
  const error = $('tag-error');
  const label = custom.hidden ? subject.value : custom.value.trim();
  if (!label) {
    error.hidden = false;
    error.textContent = '请填写标签名称。';
    custom.focus();
    return;
  }
  const body = {...current, grade:$('grade').value, subject:label, type:form.elements.kind.value};
  saving = true;
  error.hidden = true;
  for (const field of form.elements) field.disabled = true;
  $('save-book').textContent = '正在加入…';
  try {
    const saved = await account.request('/v1/solve/book', {method:'POST', body:JSON.stringify(body)});
    if (current !== question || !account.session) return;
    if (saved.id !== current.requestId) throw Error();
    bookState(null);
    $('in-book').hidden = false;
    $('in-book').focus({preventScroll:true});
  } catch (e) {
    if (!account.session || e.identityChanged || e.status === 401) return expired();
    error.hidden = false;
    error.textContent = e.status === 413 ? '题目内容太长，暂时无法保存。' :
      e.status ? e.message : '未确认保存，请联网后重试，不会重复添加。';
  } finally {
    for (const field of form.elements) field.disabled = false;
    $('save-book').textContent = '确认加入';
    saving = false;
  }
};

function balance() {
  const points = account?.profile?.balance;
  $('balance').textContent = Number.isSafeInteger(points) ? `可用 ${points.toLocaleString('zh-CN')} 积分` : '积分待确认';
}
window.addEventListener('pet-account-profile', balance);

function submitState() {
  const submitting = editor.hasAttribute('aria-busy');
  const choose = !model && $('models').childElementCount > 0;
  for (const radio of $('models').querySelectorAll('input')) radio.disabled = submitting;
  $('change').disabled = submitting;
  solve.disabled = submitting || loadingModels || choose;
  const progress = model?.id === 'hard' ? '正在解答难题，请稍候…' : '正在解题…';
  solve.textContent = submitting ? progress : loadingModels ? '读取模型中…'
    : choose ? '请先选择模型' : model ? `解答这道题 · ${model.price} 积分` : '重新读取模型';
}

function selectModel(item) {
  model = item;
  preferred = item.id;
  $('privacy').textContent = '仅框内图片会发给 AI。请避开个人信息。解题失败不扣分。';
}

async function loadModels() {
  if (loadingModels) return;
  loadingModels = true;
  model = null;
  $('models').replaceChildren();
  $('privacy').textContent = '';
  submitState();
  try {
    const data = await account.request('/v1/solve/models', {timeoutMs:10000});
    if (data.price !== prices.deepseek) {
      $('privacy').textContent = '解题费用已变更，请刷新页面后再试。';
      return;
    }
    // Older servers quote a single price for the two original models.
    // A premium choice must always carry its own explicit price.
    const items = [];
    for (const [id, expected] of Object.entries(prices)) {
      const item = data.models.find(v => v?.id === id);
      if (!item || typeof item.name !== 'string' || !item.name.trim()) continue;
      const price = item.price === undefined ? data.price : item.price;
      if (price === expected) items.push({id, name:item.name, price});
    }
    if (!items.length) {
      $('privacy').textContent = '暂时没有可用的解题模型，请稍后再试。';
      return;
    }
    const selected = items.find(item => item.id === preferred);
    if (selected) selectModel(selected);
    else $('privacy').textContent = '请从当前可用的模型中选择。';
    for (const item of items) {
      const label = document.createElement('label');
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'model';
      radio.value = item.id;
      radio.checked = model === item;
      radio.onchange = () => { selectModel(item); submitState(); message(); };
      const copy = document.createElement('span');
      const fee = document.createElement('span');
      fee.className = 'fee';
      fee.textContent = item.price + ' 积分';
      copy.append(item.name);
      if (item.id === 'hard') {
        label.className = 'hard';
        const badge = document.createElement('span');
        badge.className = 'badge';
        badge.textContent = '难题专用';
        copy.append(badge);
      }
      label.append(radio, copy, fee);
      $('models').append(label);
    }
  } catch (e) {
    if (!account.session || e.status === 401) expired();
    else $('privacy').textContent = e.identityChanged ? e.message : '未能读取解题模型，请检查网络后重试。';
  } finally {
    loadingModels = false;
    submitState();
  }
}

function message(text = '', login = false) {
  notice.textContent = text;
  if (login) {
    const link = document.createElement('a');
    link.textContent = '去登录';
    link.href = '../account.html?v=hard1&from=solve';
    notice.append(link);
  }
  notice.hidden = !text;
}

function show(panel) {
  for (const p of [picker, editor, result]) p.hidden = p !== panel;
  message();
  window.scrollTo(0, 0);
}

function clearPhoto() {
  drag = null;
  photo.removeAttribute('src');
  if (imageURL) URL.revokeObjectURL(imageURL);
  imageURL = null;
}

function clearResult() {
  bookState(null);
  wordFragment = null;
  if (docURL) URL.revokeObjectURL(docURL);
  docURL = null;
  $('word-link').removeAttribute('href');
  $('download-word').hidden = $('word-link').hidden = $('word-status').hidden = true;
  $('original').open = false;
  $('stem').replaceChildren();
  $('crop').removeAttribute('src');
  $('answer').replaceChildren();
}

// Prepare the Blob before the user taps the link so mobile browsers
// can download on a direct user gesture. Only the question reaches the writer.
async function prepareWord() {
  const current = wordFragment;
  if (!current) return;
  const link = $('word-link'), retry = $('download-word'), status = $('word-status');
  retry.disabled = true;
  try {
    const {createDocx} = await import('../mistakes/docx.mjs?v=word1');
    if (wordFragment !== current || !account.session) return;
    const doc = createDocx();
    doc.addWord(current.xml);
    docURL = URL.createObjectURL(doc.finish());
    link.href = docURL;
    link.hidden = false;
    retry.hidden = status.hidden = true;
  } catch {
    if (wordFragment !== current) return;
    status.textContent = 'Word 文件未生成。可重试或先加入错题本。';
    status.hidden = retry.hidden = false;
    retry.textContent = '重试生成 Word';
  } finally {
    retry.disabled = false;
  }
}
$('download-word').onclick = prepareWord;
$('word-link').onclick = e => {
  try { account.assertOwner(); }
  catch { e.preventDefault(); expired(); }
};

function start() {
  if (busy || saving) return;
  clearResult();
  clearPhoto();
  $('login').hidden = Boolean(account?.session);
  $('pick-buttons').hidden = !$('login').hidden;
  show(picker);
}
$('change').onclick = $('next').onclick = start;
start();
function expired() {
  clearResult();
  form.reset();
  custom.hidden = true;
  custom.required = false;
  attempt = null;
  if (!result.hidden) show(picker);
  $('login').hidden = false;
  $('pick-buttons').hidden = true;
  balance();
  if (!editor.hidden) message('登录已过期，请重新登录。', true);
}
window.addEventListener('pet-account-session', expired);

// Coordinates are fractions of the oriented original. Rotating the device or
// resizing the viewport must never round or change the final pixel rectangle.
const entire = () => selection.l === 0 && selection.r === 1 && selection.t === 0 && selection.b === 1;
function draw(box) {
  selection = box;
  for (const [k, v] of Object.entries({left:box.l, top:box.t, right:1-box.r, bottom:1-box.b})) {
    stage.style.setProperty('--'+k, 100*v+'%');
  }
  frame.style.cursor = entire() ? 'crosshair' : 'move';
  frame.classList.toggle('thin', (box.b-box.t)*stage.clientHeight < 78);
  frame.classList.toggle('narrow', (box.r-box.l)*stage.clientWidth < 78);
}
window.addEventListener('resize', () => {
  if (!editor.hidden && selection) draw(selection);
});

async function openPhoto(file) {
  if (busy || !file) return;
  if (file.size > 32*1024*1024) return message('图片太大，请选择 32 MB 以内的照片。');
  if (!/\.(?:jpe?g|png|webp|heic|heif|avif|bmp)$/i.test(file.name) &&
      !/^image\/(?:jpeg|png|webp|heic|heif|avif|bmp)$/i.test(file.type)) {
    return message('请选择照片或题目截图。');
  }
  busy = true;
  $('take').disabled = $('choose').disabled = true;
  message();
  try {
    clearPhoto();
    imageURL = URL.createObjectURL(file);
    photo.src = imageURL;
    await photo.decode();
    if (!photo.naturalWidth || !photo.naturalHeight) throw Error();
    stage.style.setProperty('--ratio', photo.naturalWidth / photo.naturalHeight);
    show(editor);
    draw({l:0,t:0,r:1,b:1});
    balance();
    if (account.session) loadModels();
    else expired();
  } catch {
    clearPhoto();
    show(picker);
    message('浏览器无法读取这张图。请重新拍照，或上传 JPEG、PNG 截图。');
  } finally {
    busy = false;
    $('take').disabled = $('choose').disabled = false;
  }
}
for (const [button,input] of [['take','camera'],['choose','gallery']]) {
  $(button).onclick = () => $(input).click();
  $(input).onchange = e => {
    const files = [...e.target.files];
    e.target.value = '';
    if (files.length > 1) message('请每次只选一张图片，框出一道题。');
    else if (files.length) openPhoto(files[0]);
  };
}

const limit = (n, min, max) => Math.max(min, Math.min(n, max));
function adjust(box, action, dx, dy) {
  const next = {...box};
  if (action === 'move') {
    const x = limit(dx, -box.l, 1-box.r), y = limit(dy, -box.t, 1-box.b);
    next.l += x; next.r += x;
    next.t += y; next.b += y;
  } else {
    const mw = Math.min(12 / stage.clientWidth, box.r-box.l);
    const mh = Math.min(12 / stage.clientHeight, box.b-box.t);
    if (action.includes('w')) next.l = limit(box.l+dx, 0, box.r-mw);
    if (action.includes('e')) next.r = limit(box.r+dx, box.l+mw, 1);
    if (action.includes('n')) next.t = limit(box.t+dy, 0, box.b-mh);
    if (action.includes('s')) next.b = limit(box.b+dy, box.t+mh, 1);
  }
  draw(next);
}

stage.onpointerdown = e => {
  if (busy || drag || !e.isPrimary || e.button !== 0) return;
  e.preventDefault();
  message();
  const bounds = stage.getBoundingClientRect();
  const box = frame.getBoundingClientRect();
  const x = e.clientX, y = e.clientY;
  // Small selections have overlapping touch targets. Prefer the closest edge.
  const horizontal = Math.abs(x-box.left) < Math.abs(x-box.right) ? 'w' : 'e';
  const vertical = Math.abs(y-box.top) < Math.abs(y-box.bottom) ? 'n' : 's';
  let action = e.target.dataset.edge;
  if (action?.length === 2) action = vertical + horizontal;
  else if (action) action = /[ew]/.test(action) ? horizontal : vertical;
  else {
    const h = Math.min(Math.abs(x-box.left), Math.abs(x-box.right));
    const v = Math.min(Math.abs(y-box.top), Math.abs(y-box.bottom));
    if (h < Math.min(9, box.width/4) && y >= box.top && y <= box.bottom) action = horizontal;
    else if (v < Math.min(9, box.height/4) && x >= box.left && x <= box.right) action = vertical;
    else action = frame.contains(e.target) && !entire() ? 'move' : 'draw';
  }
  drag = {id:e.pointerId, x, y, bounds, box:selection, action};
  stage.setPointerCapture(e.pointerId);
};
stage.onpointermove = e => {
  if (!drag || e.pointerId !== drag.id) return;
  const {bounds, box, x, y, action} = drag;
  const dx = (e.clientX-x)/bounds.width, dy = (e.clientY-y)/bounds.height;
  if (action !== 'draw') return adjust(box, action, dx, dy);
  const x1 = limit((x-bounds.left)/bounds.width, 0, 1);
  const y1 = limit((y-bounds.top)/bounds.height, 0, 1);
  const x2 = limit(x1+dx, 0, 1), y2 = limit(y1+dy, 0, 1);
  if (Math.abs(x1-x2)*bounds.width < 12 || Math.abs(y1-y2)*bounds.height < 12) return;
  draw({l:Math.min(x1,x2),r:Math.max(x1,x2),t:Math.min(y1,y2),b:Math.max(y1,y2)});
};
stage.onpointerup = e => { if (drag?.id === e.pointerId) {stage.onpointermove(e); drag = null;} };
stage.onlostpointercapture = stage.onpointercancel = e => { if (drag?.id === e.pointerId) drag = null; };
stage.oncontextmenu = e => e.preventDefault();
frame.onkeydown = e => {
  const arrows = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  if (busy || drag || !Object.hasOwn(arrows, e.key)) return;
  e.preventDefault();
  const [x,y] = arrows[e.key], step = e.shiftKey ? 10 : 1;
  message();
  adjust(selection, e.target.dataset.edge || 'move', x*step/stage.clientWidth, y*step/stage.clientHeight);
};

function crop() {
  const w = photo.naturalWidth, h = photo.naturalHeight;
  const x = Math.round(w*selection.l), y = Math.round(h*selection.t);
  const width = Math.round(w*selection.r)-x, height = Math.round(h*selection.b)-y;
  if (width < 12 || height < 12) throw Error('选区太小，请把完整的题目框进来。');
  const canvas = document.createElement('canvas');
  try {
    // Draw only the selected pixels. A fresh canvas also removes camera metadata.
    for (const longSide of [2200, 1700, 1280]) {
      const scale = Math.min(1,longSide/Math.max(width,height));
      canvas.width = Math.max(1,Math.round(width*scale));
      canvas.height = Math.max(1,Math.round(height*scale));
      const ctx = canvas.getContext('2d',{alpha:false});
      if (!ctx) throw Error('浏览器无法裁剪，请试试尺寸较小的图片。');
      ctx.fillStyle = 'white';
      ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(photo,x,y,width,height,0,0,canvas.width,canvas.height);
      for (const quality of [.92,.80]) {
        const url = canvas.toDataURL('image/jpeg',quality);
        if (url.startsWith('data:image/jpeg;base64,') && url.length*3/4 <= 2500000) return url;
      }
    }
    throw Error('图片无法压缩，请换一张清晰的题目截图。');
  } finally {
    canvas.width = canvas.height = 0;
  }
}

solve.onclick = async () => {
  if (busy || drag || editor.hidden || loadingModels) return;
  if (!account?.session) return message('请登录后再解题。', true);
  if (!model) return loadModels();
  const {id, name, price} = model;
  busy = true;
  editor.setAttribute('aria-busy','true');
  submitState();
  message();
  let sent = false;
  try {
    await account.ready;
    if (!account.session) return expired();
    // A lost response can still have been billed. Retry the same bytes with
    // the same ID on an explicit click only, even if the balance is now zero.
    const image = attempt && selection === submittedBox ? 'data:image/jpeg;base64,' + attempt.image : crop();
    const encoded = image.slice(image.indexOf(',')+1);
    if (attempt?.model !== id || attempt.image !== encoded || attempt.price !== price) {
      if (!crypto.randomUUID) throw Error('请在新版浏览器中通过 HTTPS 打开本站后再试。');
      attempt = {format:'word1', model:id, price, requestId:crypto.randomUUID(), image:encoded};
    }
    submittedBox = selection;
    sent = true;
    const {answer, question:stem, word, profile, proof, price:charged, model:used} = await account.request('/v1/solve', {
      method:'POST',timeoutMs:id === 'hard' ? 295000 : 155000,
      body:JSON.stringify(attempt)
    });
    if (typeof answer !== 'string' || !answer.trim()) throw Error();
    account.updateProfile(profile);
    renderAnswer($('answer'), answer);
    const label = id === 'hard' ? `${name} · 难题专用` : name;
    $('receipt').textContent = used === id && (charged === price || (charged === undefined && id !== 'hard'))
      ? `${label} · 本题已扣 ${price} 积分`
      : '扣分信息与提交时不符，请保留本页并联系站长。';
    $('crop').src = image;
    if (stem && word) {
      renderQuestion($('stem'), stem);
      wordFragment = {xml:word};
      prepareWord();
      bookState(proof ? {question:stem, word, answer, proof, requestId:attempt.requestId} : null);
    } else {
      $('original').open = true;
      $('word-status').textContent = '本次返回旧版解答，没有 Word 题目。';
      $('word-status').hidden = false;
    }
    show(result);
    clearPhoto();
    attempt = null;
  } catch (e) {
    if (!account.session || e.status === 401) expired();
    else if (e.status === 402 || e.status === 409) {
      if (e.status === 409) attempt = null;
      message(e.status === 402 ? `积分不足，所选模型每题需要 ${price} 积分。` : e.message+' 再次提交将按新题计费。');
      account.checkIn().catch(() => {});
    }
    else if (e.status === 413) message('图片太大，请缩小选区再试。');
    else if (e.status || e.identityChanged || (!sent && !(e instanceof DOMException))) message(e.message);
    else if (!sent) message('无法裁剪这张图片，请换一张题目截图。');
    else message('未收到完整解析。请保留本页、模型和选区，联网后尽快重试，同一次解题不会重复扣分。');
    if (e.status === 503 || e.status === 422) loadModels();
    notice.scrollIntoView({block:'nearest'});
  } finally {
    editor.removeAttribute('aria-busy');
    submitState();
    busy = false;
  }
};
