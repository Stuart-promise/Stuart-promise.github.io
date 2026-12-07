import {renderQuestion, renderAnswer} from '../solve/answer.mjs?v=word1';
import {grades, subjects, types} from './tags.mjs?v=1';

const $ = id => document.getElementById(id);
const jpeg = data => 'data:image/jpeg;base64,' + data;

export function showSolution(container, item) {
  renderAnswer(container, item.answer || '这道题还没有参考解法，可以按自己的掌握情况记录。');
  if (item.note) {
    const title = document.createElement('h3'), note = document.createElement('div');
    title.textContent = '我的错因';
    renderAnswer(note, item.note);
    container.append(title, note);
  }
}

async function encodePhoto(file) {
  if (!file || file.size > 25 * 1024 * 1024) throw Error('请选择 25 MB 以内的照片。');
  const url = URL.createObjectURL(file), img = new Image();
  try {
    img.src = url;
    await img.decode();
    const scale = Math.min(1, 2200 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    for (const quality of [.88, .75, .62]) {
      const encoded = canvas.toDataURL('image/jpeg', quality).split(',')[1];
      if (encoded && encoded.length < 2900000) return encoded;
    }
    throw Error('图片过大，请裁出题目部分后重试。');
  } catch (err) {
    throw Error(err instanceof DOMException ? '无法读取照片，请选择 JPG 或 PNG。' : err.message);
  } finally { URL.revokeObjectURL(url); }
}

export function setupPractice(request, ownsPage, saved) {
  const manual = $('manual-dialog'), form = $('manual-form'), practice = $('practice-dialog');
  const report = text => { $('practice-status').textContent = text; };
  const name = $('do-today'), picker = $('manual-image'), preview = $('manual-preview');
  for (const grade of grades) $('manual-grade').add(new Option(grade, grade));
  for (const type of types) $('manual-type').add(new Option(type, type));
  for (const subject of subjects) $('manual-subject-list').append(new Option(subject, subject));
  let action = 0, generation = 0, card = null, previewURL, attempt, saving = false;

  function resetQuestion() {
    card = null;
    $('practice-question').replaceChildren();
    $('practice-answer').replaceChildren();
    $('practice-image').removeAttribute('src');
    for (const id of ['practice-image','practice-reveal','practice-answer','practice-ratings','practice-retry']) $(id).hidden = true;
  }
  function releasePreview() {
    preview.removeAttribute('src');
    preview.hidden = true;
    if (previewURL) URL.revokeObjectURL(previewURL);
    previewURL = null;
  }
  function formatChanged() {
    const photo = form.elements.format.value === 'photo';
    $('manual-text-label').hidden = photo;
    $('manual-question').disabled = photo;
    $('manual-image-label').hidden = !photo;
    picker.required = photo;
    picker.disabled = !photo;
  }
  for (const radio of form.elements.format) radio.onchange = formatChanged;
  picker.onchange = () => {
    releasePreview();
    if (picker.files[0]) {
      previewURL = URL.createObjectURL(picker.files[0]);
      preview.src = previewURL;
      preview.hidden = false;
    }
  };
  function clearForm() {
    releasePreview();
    attempt = null;
    form.reset();
    $('manual-type').value = '解答题';
    $('manual-status').textContent = '';
    formatChanged();
  }
  function clear() {
    generation++;
    action++;
    manual.close();
    practice.close();
    resetQuestion();
    clearForm();
    report('');
    $('action-status').textContent = '';
    $('notebook-actions').hidden = true;
  }
  function updateLabel(plan) {
    name.textContent = plan.dueCount ? '今天重做 · ' + plan.dueCount + ' 题' : '今天重做';
  }
  async function refresh() {
    const n = ++action;
    try {
      const plan = await request('/review/summary');
      if (n === action) updateLabel(plan);
    } catch { /* The review button can retry the full request. */ }
  }
  $('add-manual').onclick = () => {
    if (!ownsPage() || saving) return;
    clearForm();
    attempt = crypto.randomUUID();
    manual.showModal();
  };
  $('manual-close').onclick = () => manual.close();
  manual.addEventListener('close', () => { if (!manual.open) clearForm(); });
  form.onsubmit = async e => {
    e.preventDefault();
    if (saving || !ownsPage() || !attempt) return;
    const id = attempt, photo = form.elements.format.value === 'photo';
    const data = {
      requestId:id, subject:$('manual-subject').value.trim(), grade:$('manual-grade').value,
      type:$('manual-type').value, question:photo ? '' : $('manual-question').value,
      answer:$('manual-answer').value, note:$('manual-note').value, image:''
    };
    saving = form.inert = true;
    $('manual-status').textContent = '正在保存…';
    try {
      if (photo) data.image = await encodePhoto(picker.files[0]);
      if (id !== attempt || !ownsPage()) return;
      await request('/manual', data);
      if (!ownsPage()) return;
      if (manual.open && id === attempt) manual.close();
      $('action-status').textContent = '已加入错题本';
      saved();
      refresh();
    } catch (err) {
      if (manual.open && id === attempt) $('manual-status').textContent = err.message;
    } finally { saving = form.inert = false; }
  };
  async function load(plan) {
    const n = ++generation;
    resetQuestion();
    report('正在读取题目…');
    try {
      if (!plan) plan = await request('/review/today');
      if (n !== generation || !practice.open) return;
      updateLabel(plan);
      if (!plan.items.length) {
        report(plan.completed ? '今天的重做已完成，共 ' + plan.completed + ' 题。' : '今天没有待重做的题目。');
        return;
      }
      const id = plan.items[0].id, item = await request('/review/prompt/' + encodeURIComponent(id));
      if (n !== generation || !practice.open) return;
      card = {id, day:plan.day};
      if (item.question) renderQuestion($('practice-question'), item.question);
      else {
        $('practice-image').src = jpeg(item.image);
        $('practice-image').hidden = false;
      }
      report('第 ' + (plan.completed + 1) + ' / ' + (plan.completed + plan.dueCount) + ' 题 · 先自己做一遍');
      $('practice-reveal').disabled = false;
      $('practice-reveal').hidden = false;
      practice.scrollTop = 0;
    } catch (err) {
      if (n === generation) {
        report(err.message);
        $('practice-retry').hidden = false;
      }
    }
  }
  function openToday() {
    if (!ownsPage() || practice.open) return;
    practice.showModal();
    load();
  }
  name.onclick = openToday;
  $('practice-close').onclick = () => practice.close();
  practice.onclose = () => {
    if (practice.open) return;
    generation++;
    resetQuestion();
  };
  $('practice-retry').onclick = () => load();
  $('practice-reveal').onclick = async () => {
    const current = card;
    if (!current) return;
    $('practice-reveal').disabled = true;
    try {
      const item = await request('/' + encodeURIComponent(current.id));
      if (card !== current || !practice.open) return;
      showSolution($('practice-answer'), item);
      $('practice-answer').hidden = $('practice-ratings').hidden = false;
      $('practice-reveal').hidden = true;
      report('对照参考解法，记录这次的结果。');
    } catch (err) {
      if (card === current) {
        $('practice-reveal').disabled = false;
        report(err.message);
      }
    }
  };
  for (const button of $('practice-ratings').querySelectorAll('button')) {
    button.onclick = async () => {
      const current = card;
      if (!current || current.pending || !ownsPage()) return;
      current.pending = true;
      const controls = $('practice-ratings');
      controls.inert = true;
      try {
        const plan = await request('/review/feedback', {id:current.id, day:current.day, rating:button.dataset.rating});
        if (current === card && practice.open) await load(plan);
        else if (ownsPage()) refresh();
      } catch (err) {
        if (current === card) {
          report(err.message);
          if (err.status === 409) $('practice-retry').hidden = false;
        }
      } finally {
        current.pending = false;
        controls.inert = false;
      }
    };
  }
  function start() {
    $('notebook-actions').hidden = false;
    refresh();
    if (location.hash === '#today') openToday();
    window.addEventListener('hashchange', () => { if (location.hash === '#today') openToday(); });
  }
  return {start, refresh, clear};
}
