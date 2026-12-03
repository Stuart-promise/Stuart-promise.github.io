import {renderAnswer} from './answer.mjs';

const $ = id => document.getElementById(id);
const account = window.PetAccount;
const picker = $('picker'), editor = $('editor'), result = $('result');
const stage = $('stage'), frame = $('frame'), photo = $('photo');
const solve = $('solve'), notice = $('notice');
let imageURL, selection, drag, busy = false;

function message(text = '', login = false) {
  notice.textContent = text;
  if (login) {
    const link = document.createElement('a');
    link.textContent = '去登录';
    link.href = '../account.html?from=solve';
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

function start() {
  if (busy) return;
  clearPhoto();
  $('crop').removeAttribute('src');
  $('answer').replaceChildren();
  $('login').hidden = Boolean(account?.session);
  $('pick-buttons').hidden = !$('login').hidden;
  show(picker);
}
$('change').onclick = $('next').onclick = start;
start();
account?.ready.then(() => {
  if (!account.session && !busy) start();
});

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
  if (busy || drag || editor.hidden) return;
  if (!account?.session) return message('请登录后再解题。', true);
  busy = true;
  editor.setAttribute('aria-busy','true');
  solve.disabled = $('change').disabled = true;
  solve.textContent = '正在解题…';
  message();
  let sent = false;
  try {
    await account.ready;
    const image = crop();
    sent = true;
    const {answer} = await account.request('/v1/solve', {
      method:'POST',timeoutMs:155000,
      body:JSON.stringify({image:image.slice(image.indexOf(',')+1)})
    });
    if (typeof answer !== 'string' || !answer.trim()) throw Error();
    await renderAnswer($('answer'), answer);
    $('crop').src = image;
    show(result);
    clearPhoto();
  } catch (e) {
    if (!account.session || e.status === 401) message('登录已过期，请重新登录。', true);
    else if (e.status === 413) message('图片太大，请缩小选区再试。');
    else if (e.status || e.identityChanged || (!sent && !(e instanceof DOMException))) message(e.message);
    else if (!sent) message('无法裁剪这张图片，请换一张题目截图。');
    else message('未收到完整解析，请检查网络或稍后再试。');
    notice.scrollIntoView({block:'nearest'});
  } finally {
    editor.removeAttribute('aria-busy');
    solve.disabled = $('change').disabled = false;
    solve.textContent = '解答这道题';
    busy = false;
  }
};
