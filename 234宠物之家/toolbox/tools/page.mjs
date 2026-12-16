import { createKey } from './keys.mjs';
import { mountPdfStudio } from './pdf/studio.mjs';

const $ = id => document.getElementById(id);
const modes = ['pdf', 'compress', 'convert', 'resize', 'draw', 'name'];
const tabMeta = [
  { label: 'PDF 工具箱', icon: 'pdf', badge: 'Bento' },
  { label: '图片压缩', icon: 'compress' },
  { label: '图片格式转换', icon: 'image' },
  { label: '批量调整尺寸', icon: 'size' },
  { label: '随机抽签', icon: 'shuffle' },
  { label: '随机点名', icon: 'text' }
];
const labels = ['PDF 工具箱', '图片压缩', '图片格式转换', '批量调整图片尺寸', '随机抽签', '随机点名'];

let mode = 0;
let busy = false;
let files = [];
let results = [];
let urls = [];
const pools = { 4: { text: '', past: [] }, 5: { text: '', past: [] } };

const pdfStudio = mountPdfStudio($('pdf-studio'), {
  onToolChange: toolId => {
    const targetHash = toolId ? '#pdf/' + toolId : '#pdf';
    if (location.hash !== targetHash) history.pushState(null, '', targetHash);
  }
});

// Top mode tabs (pure Canvas virtual keys)
const tabKeys = tabMeta.map((item, i) => {
  const key = createKey({
    label: item.label,
    icon: item.icon,
    badge: item.badge || '',
    variant: 'tab',
    height: 42,
    className: i === 0 ? 'tab-key tab-key-pdf' : 'tab-key'
  }, () => {
    if (!busy && i !== mode) {
      history.pushState(null, '', '#' + modes[i]);
      show();
    } else if (!busy && i === 0 && location.hash.startsWith('#pdf/')) {
      history.pushState(null, '', '#pdf');
      pdfStudio.openLauncher(false);
    }
  });
  $('tabs').append(key);
  return key;
});

// Existing image & lottery action keys (migrated to pure Canvas virtual keys)
const processKey = createKey({
  id: 'process',
  label: '开始处理',
  icon: 'play',
  variant: 'primary',
  height: 44,
  className: 'action-key-full'
}, () => runImageProcess());
$('processWrap').append(processKey);

const zipKey = createKey({
  id: 'zip',
  label: '打包下载',
  icon: 'zip',
  variant: 'subtle',
  width: 118,
  height: 40,
  disabled: true
}, () => runZipDownload());
$('zipWrap').append(zipKey);

const pickKey = createKey({
  id: 'pick',
  label: '开始抽取',
  icon: 'play',
  variant: 'primary',
  width: 126,
  height: 43
}, () => runPick());

const resetKey = createKey({
  id: 'reset',
  label: '重置轮次',
  icon: 'reset',
  variant: 'subtle',
  width: 118,
  height: 43
}, () => {
  if (pools[mode]) {
    pools[mode].past = [];
    refresh();
  }
});
$('lotteryActions').append(pickKey, resetKey);

function parseRoute() {
  const raw = location.hash.slice(1);
  if (!raw) return { modeIdx: 0, pdfTool: '' };
  if (raw === 'pdf' || raw.startsWith('pdf/')) {
    return { modeIdx: 0, pdfTool: raw.slice(4) };
  }
  const idx = modes.indexOf(raw);
  return { modeIdx: idx >= 0 ? idx : 0, pdfTool: '' };
}

function show() {
  if (busy) return;
  const { modeIdx, pdfTool } = parseRoute();
  mode = modeIdx;
  tabKeys.forEach((k, i) => k.update({ active: i === mode }));

  $('pdf-studio').hidden = mode !== 0;
  $('images').hidden = mode < 1 || mode > 3;
  $('lottery').hidden = mode < 4;

  if (mode === 0) {
    if (pdfTool) pdfStudio.openTool(pdfTool, false);
    else pdfStudio.openLauncher(false);
    requestAnimationFrame(() => pdfStudio.repaint());
    return;
  }

  if (mode >= 4) {
    $('listTitle').textContent = mode === 4 ? '签文列表' : '姓名列表';
    $('items').value = pools[mode].text;
    $('items').placeholder = mode === 4 ? '每行一项，例如\n去公园\n看电影\n读一本书' : '每行一个名字，同名请加编号';
    pickKey.update({ label: mode === 4 ? '抽签' : '点名', ariaLabel: mode === 4 ? '抽签' : '点名' });
    refresh();
    requestAnimationFrame(() => { pickKey.repaint(); resetKey.repaint(); });
    return;
  }

  const imgMode = mode - 1; // 0: compress, 1: convert, 2: resize
  $('tool').textContent = labels[mode];
  $('sizes').hidden = imgMode !== 2;
  $('limitRow').hidden = imgMode !== 0;
  $('formatRow').hidden = imgMode === 0;
  $('qualityRow').hidden = imgMode !== 0 && $('format').value === 'png';
  $('tip').textContent = imgMode === 0
    ? '输出 JPG，透明处填白。填写目标大小时可能缩小尺寸。'
    : 'JPG 将透明处填白。PNG 和 WebP 可以保留透明度。';
  preview();
  requestAnimationFrame(() => { processKey.repaint(); zipKey.repaint(); });
}

window.addEventListener('hashchange', show);
$('format').onchange = show;
$('quality').oninput = () => { $('qualityValue').value = $('quality').value + '%'; };

function size(n) {
  return n > 1048576 ? (n / 1048576).toFixed(2) + ' MB' : (n / 1024).toFixed(1) + ' KB';
}
function url(file) {
  const u = URL.createObjectURL(file);
  urls.push(u);
  return u;
}

function preview() {
  urls.forEach(u => URL.revokeObjectURL(u));
  urls = [];
  results = [];
  zipKey.update({ disabled: true });
  $('list').replaceChildren();
  $('message').textContent = '';
  for (const file of files) {
    const row = document.createElement('div');
    row.className = 'file';
    row.innerHTML = '<img alt=""><div><b></b><small></small><small></small></div>';
    const img = row.querySelector('img');
    img.loading = 'lazy';
    img.src = url(file);
    const desc = row.querySelector('small');
    desc.textContent = size(file.size);
    img.onload = () => { desc.textContent = img.naturalWidth + ' × ' + img.naturalHeight + ' · ' + size(file.size); };
    row.querySelector('b').textContent = file.name;
    $('list').append(row);
  }
}

function choose(input) {
  if (busy) return;
  const next = [...input];
  if (!next.length) return;
  if (next.length > 40 || next.reduce((s, f) => s + f.size, 0) > 150 * 1048576) {
    return ($('message').textContent = '每批最多 40 张，共 150 MB，请分批处理。');
  }
  files = next.filter(f => /^image\/(png|webp|jpeg)$/.test(f.type));
  preview();
  if (next.length !== files.length) $('message').textContent = '已跳过非 JPG、PNG、WebP 文件。';
}

$('files').onchange = e => { choose(e.target.files); e.target.value = ''; };
$('drop').ondragover = e => e.preventDefault();
$('drop').ondrop = e => { e.preventDefault(); choose(e.dataTransfer.files); };

function dimensions(img) {
  const imgMode = mode - 1;
  let w = img.naturalWidth, h = img.naturalHeight;
  if (imgMode === 2) {
    const x = +$('width').value, y = +$('height').value;
    if ((!x && !y) || (!$('lock').checked && (!x || !y)) || !$('width').checkValidity() || !$('height').checkValidity()) {
      throw Error('请填写有效尺寸（1–8192 像素）。');
    }
    if ($('lock').checked) {
      const scale = Math.min(x ? x / w : Infinity, y ? y / h : Infinity);
      w = Math.max(1, Math.round(w * scale));
      h = Math.max(1, Math.round(h * scale));
    } else {
      w = x;
      h = y;
    }
  }
  if (w * h > 16000000 || Math.max(w, h) > 8192) throw Error('尺寸过大，请先缩小到 1600 万像素以内。');
  return [w, h];
}

async function processFile(img) {
  const imgMode = mode - 1;
  await img.decode();
  const c = document.createElement('canvas'), ctx = c.getContext('2d');
  const type = 'image/' + (imgMode ? $('format').value : 'jpeg');
  let [w, h] = dimensions(img);
  const max = imgMode ? 0 : Number($('limit').value) * 1024;
  const encode = q => new Promise((ok, fail) =>
    c.toBlob(b => (b?.type === type ? ok(b) : fail(Error('浏览器不支持该格式，请更换格式。'))), type, q)
  );
  try {
    for (let attempt = 0; attempt < 12; attempt++) {
      c.width = w;
      c.height = h;
      if (type === 'image/jpeg') {
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, w, h);
      }
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, w, h);
      let hi = Number($('quality').value) / 100, lo = 0.05, b = await encode(hi);
      if (!max || b.size <= max) return { b, w, h };
      b = await encode(lo);
      if (b.size <= max) {
        for (let i = 0; i < 6; i++) {
          const mid = (lo + hi) / 2, t = await encode(mid);
          if (t.size <= max) { b = t; lo = mid; } else hi = mid;
        }
        return { b, w, h };
      }
      const ratio = Math.min(0.8, Math.sqrt(max / b.size) * 0.94);
      w = Math.max(1, Math.floor(w * ratio));
      h = Math.max(1, Math.floor(h * ratio));
    }
    throw Error('目标过小，请提高 KB 上限。');
  } finally {
    c.width = c.height = 1;
  }
}

function freeze(value) {
  busy = value;
  document.querySelectorAll('#images input, #images select').forEach(el => { el.disabled = value; });
  tabKeys.forEach(k => k.update({ disabled: value }));
  processKey.update({ disabled: value });
  zipKey.update({ disabled: value || !results.length });
  if (!busy && mode !== parseRoute().modeIdx) show();
}

async function runImageProcess() {
  const imgMode = mode - 1;
  if (!files.length) return ($('message').textContent = '请先选择图片。');
  if (!imgMode && !$('limit').checkValidity()) return ($('message').textContent = '请填写 1 至 50000 的整数。');
  preview();
  freeze(true);
  try {
    for (const [i, file] of files.entries()) {
      const row = $('list').children[i], out = row.querySelector('small:last-child');
      $('message').textContent = '正在处理 ' + (i + 1) + ' / ' + files.length;
      try {
        const img = row.querySelector('img');
        img.loading = 'eager';
        const { b, w, h } = await processFile(img);
        const a = document.createElement('a');
        a.className = 'btn';
        a.textContent = '下载';
        a.download = (i + 1) + '-' + file.name.replace(/\.[^.]*$/, '').replace(/[\\/:*?"<>|]/g, '_') + '.' + b.type.split('/')[1].replace('jpeg', 'jpg');
        a.href = url(b);
        results.push([a.download, b]);
        row.append(a);
        out.textContent = '→ ' + w + ' × ' + h + ' · ' + size(b.size) + (imgMode === 0 && b.size >= file.size ? '（原图更小）' : '');
      } catch (e) {
        out.textContent = e.name === 'EncodingError' ? '无法读取这张图片' : e.message;
      }
    }
    $('message').textContent = '已完成 ' + results.length + ' / ' + files.length + ' 张。';
  } finally {
    freeze(false);
  }
}

async function runZipDownload() {
  if (!results.length) return;
  freeze(true);
  try {
    const entries = {};
    for (const [name, b] of results) entries[name] = new Uint8Array(await b.arrayBuffer());
    const a = document.createElement('a');
    a.href = url(new Blob([fflate.zipSync(entries, { level: 0 })], { type: 'application/zip' }));
    a.download = '图片合集.zip';
    a.click();
  } catch {
    $('message').textContent = '打包失败，请分别下载或减少图片数量。';
  } finally {
    freeze(false);
  }
}

function options() {
  const data = pools[mode];
  const used = new Set($('unique').checked ? data.past.flat() : []);
  return [...new Set(data.text.split(/[\n,，、；;]/).map(v => v.trim()).filter(Boolean))].filter(v => !used.has(v));
}

function refresh() {
  const data = pools[mode];
  if (!data) return;
  $('winner').textContent = data.past.at(-1)?.join(' · ') || '等待抽取';
  $('remain').textContent = '可抽 ' + options().length + ' 项，相同文本按一项计算。编辑名单会重置轮次。';
  $('history').replaceChildren();
  data.past.forEach(group => {
    const li = document.createElement('li');
    li.textContent = group.join('、');
    $('history').append(li);
  });
}

$('items').oninput = () => {
  if (!pools[mode]) return;
  pools[mode] = { text: $('items').value, past: [] };
  refresh();
};
$('unique').onchange = refresh;

function runPick() {
  const items = options(), n = Number($('amount').value), group = [];
  if (!items.length || !Number.isInteger(n) || n < 1 || n > items.length) {
    return ($('winner').textContent = items.length
      ? '请输入 1 至 ' + items.length + ' 的整数'
      : pools[mode].past.length
        ? '已抽完，请重置轮次'
        : '请先填写列表');
  }
  for (let i = 0; i < n; i++) {
    const k = items.length, cap = 4294967296 - (4294967296 % k);
    let r;
    do { r = crypto.getRandomValues(new Uint32Array(1))[0]; } while (r >= cap);
    group.push(items.splice(r % k, 1)[0]);
  }
  pools[mode].past.push(group);
  refresh();
}

show();
