// BentoPDF local PDF engine (ported from alam00000/bentopdf, AGPL-3.0)
// Runs 100% in the browser using pdf-lib, pdfjs-dist, and qpdf-wasm.

let pdfLibPromise = null;
let pdfjsPromise = null;
let qpdfPromise = null;

export async function getPdfLib() {
  if (!pdfLibPromise) {
    pdfLibPromise = import('./vendor/pdf-lib.mjs');
  }
  return pdfLibPromise;
}

export async function getPdfJs() {
  if (!pdfjsPromise) {
    pdfjsPromise = import('./vendor/pdfjs.mjs').then(mod => {
      mod.GlobalWorkerOptions.workerSrc = new URL('./vendor/pdf.worker.min.mjs', import.meta.url).href;
      return mod;
    });
  }
  return pdfjsPromise;
}

export async function getQpdf() {
  if (!qpdfPromise) {
    qpdfPromise = import('./vendor/qpdf.mjs').then(async mod => {
      const factory = typeof mod.default === 'function' ? mod.default : mod.default?.default;
      if (typeof factory !== 'function') throw new Error('无法初始化 QPDF 引擎');
      return factory({
        locateFile: () => new URL('./vendor/qpdf.wasm', import.meta.url).href,
        noInitialRun: true,
        print: () => {},
        printErr: () => {}
      });
    });
  }
  return qpdfPromise;
}

export function formatBytes(bytes) {
  if (bytes >= 1048576) return (bytes / 1048576).toFixed(2) + ' MB';
  if (bytes >= 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return bytes + ' B';
}

export function sanitizeBaseName(filename) {
  return (filename || 'document').replace(/\.[^.]*$/, '').replace(/[\\/:*?"<>|]/g, '_') || 'document';
}

export function parsePageRange(rangeStr, totalPages) {
  if (!rangeStr || !rangeStr.trim()) {
    return Array.from({ length: totalPages }, (_, i) => i);
  }
  const indices = new Set();
  const parts = rangeStr.replace(/，/g, ',').split(',');
  for (const raw of parts) {
    const part = raw.trim();
    if (!part) continue;
    if (part.includes('-')) {
      const [s, e] = part.split('-').map(v => parseInt(v.trim(), 10));
      if (!Number.isFinite(s) || !Number.isFinite(e)) continue;
      const start = Math.max(1, Math.min(s, e));
      const end = Math.min(totalPages, Math.max(s, e));
      for (let p = start; p <= end; p++) indices.add(p - 1);
    } else {
      const p = parseInt(part, 10);
      if (Number.isFinite(p) && p >= 1 && p <= totalPages) indices.add(p - 1);
    }
  }
  return [...indices].sort((a, b) => a - b);
}

export async function readFileBytes(file) {
  return new Uint8Array(await file.arrayBuffer());
}

export async function loadPdfLibDoc(bytes) {
  const { PDFDocument } = await getPdfLib();
  try {
    return await PDFDocument.load(bytes, { ignoreEncryption: false });
  } catch (err) {
    if (/encrypt/i.test(String(err?.message || err))) {
      throw new Error('该 PDF 受密码保护，请先在「加密 / 解密 / 元数据」工具中解除密码后再处理。');
    }
    throw new Error('无法解析此 PDF 文件，请确认文件未损坏。');
  }
}

export async function getPdfPageCount(file) {
  const bytes = await readFileBytes(file);
  const doc = await loadPdfLibDoc(bytes);
  return doc.getPageCount();
}

export async function renderPageToCanvas(fileOrBytes, pageNum, maxWidth = 420) {
  const pdfjs = await getPdfJs();
  const raw = fileOrBytes instanceof Uint8Array ? fileOrBytes : await readFileBytes(fileOrBytes);
  const loadingTask = pdfjs.getDocument({ data: raw.slice() });
  const pdf = await loadingTask.promise;
  try {
    const clamped = Math.max(1, Math.min(pageNum, pdf.numPages));
    const page = await pdf.getPage(clamped);
    const vp0 = page.getViewport({ scale: 1 });
    const scale = Math.min(2.5, Math.max(0.25, maxWidth / vp0.width));
    const vp = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(vp.width));
    canvas.height = Math.max(1, Math.round(vp.height));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport: vp }).promise;
    return { canvas, pageCount: pdf.numPages, width: vp0.width, height: vp0.height };
  } finally {
    await pdf.destroy();
  }
}

export async function renderAllThumbnails(file, maxWidth = 170, onThumb) {
  const pdfjs = await getPdfJs();
  const raw = await readFileBytes(file);
  const pdf = await pdfjs.getDocument({ data: raw.slice() }).promise;
  const thumbs = [];
  try {
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const vp0 = page.getViewport({ scale: 1 });
      const scale = Math.min(1.5, Math.max(0.18, maxWidth / vp0.width));
      const vp = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(vp.width));
      canvas.height = Math.max(1, Math.round(vp.height));
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
      const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
      canvas.width = canvas.height = 1;
      const item = { index: i - 1, pageNum: i, dataUrl, width: vp0.width, height: vp0.height };
      thumbs.push(item);
      if (onThumb) onThumb(item, i, pdf.numPages);
    }
    return thumbs;
  } finally {
    await pdf.destroy();
  }
}

// 1. Merge PDFs
export async function mergePdfs(files, { reverse = false } = {}) {
  const { PDFDocument } = await getPdfLib();
  const out = await PDFDocument.create();
  const list = reverse ? [...files].reverse() : files;
  let totalPages = 0;
  for (const file of list) {
    const src = await loadPdfLibDoc(await readFileBytes(file));
    const copied = await out.copyPages(src, src.getPageIndices());
    copied.forEach(p => out.addPage(p));
    totalPages += copied.length;
  }
  const bytes = new Uint8Array(await out.save({ useObjectStreams: true }));
  return { bytes, pageCount: totalPages, name: '合并文档.pdf' };
}

// 2. Split / Extract PDF
export async function splitPdf(file, { mode = 'range', range = '', every = 1 } = {}) {
  const { PDFDocument } = await getPdfLib();
  const src = await loadPdfLibDoc(await readFileBytes(file));
  const total = src.getPageCount();
  const base = sanitizeBaseName(file.name);

  if (mode === 'range') {
    const indices = parsePageRange(range, total);
    if (!indices.length) throw new Error('页码范围无效，请填写如 1-3, 5（共 ' + total + ' 页）。');
    const out = await PDFDocument.create();
    const copied = await out.copyPages(src, indices);
    copied.forEach(p => out.addPage(p));
    const bytes = new Uint8Array(await out.save({ useObjectStreams: true }));
    return [{ name: `${base}-提取(${indices.length}页).pdf`, bytes, pageCount: indices.length }];
  }

  const step = mode === 'each' ? 1 : Math.max(1, Math.min(total, parseInt(every, 10) || 1));
  const outputs = [];
  for (let start = 0; start < total; start += step) {
    const end = Math.min(total, start + step);
    const idxs = [];
    for (let i = start; i < end; i++) idxs.push(i);
    const out = await PDFDocument.create();
    const copied = await out.copyPages(src, idxs);
    copied.forEach(p => out.addPage(p));
    const bytes = new Uint8Array(await out.save({ useObjectStreams: true }));
    const label = start + 1 === end ? `第${start + 1}页` : `第${start + 1}-${end}页`;
    outputs.push({ name: `${base}-${label}.pdf`, bytes, pageCount: idxs.length });
  }
  return outputs;
}

// 3. Visual Page Organizer (reorder, rotate, duplicate, delete, insert blank)
export async function organizePdf(file, items) {
  if (!items.length) throw new Error('至少需要保留 1 个页面。');
  const { PDFDocument, degrees, PageSizes } = await getPdfLib();
  const src = await loadPdfLibDoc(await readFileBytes(file));
  const out = await PDFDocument.create();
  for (const item of items) {
    if (item.blank) {
      out.addPage(item.size || PageSizes.A4);
    } else {
      const [copied] = await out.copyPages(src, [item.sourceIndex]);
      const rot = ((copied.getRotation().angle + (item.rotation || 0)) % 360 + 360) % 360;
      copied.setRotation(degrees(rot));
      out.addPage(copied);
    }
  }
  const bytes = new Uint8Array(await out.save({ useObjectStreams: true }));
  return { bytes, pageCount: items.length, name: `${sanitizeBaseName(file.name)}-已整理.pdf` };
}

// 4. Crop PDF margins
export async function cropPdf(file, { top = 0, right = 0, bottom = 0, left = 0, unit = 'mm', range = '' } = {}) {
  const factor = unit === 'mm' ? 72 / 25.4 : 1;
  const t = Math.max(0, Number(top) || 0) * factor;
  const r = Math.max(0, Number(right) || 0) * factor;
  const b = Math.max(0, Number(bottom) || 0) * factor;
  const l = Math.max(0, Number(left) || 0) * factor;
  const doc = await loadPdfLibDoc(await readFileBytes(file));
  const indices = parsePageRange(range, doc.getPageCount());
  if (!indices.length) throw new Error('所选页码范围为空。');
  for (const idx of indices) {
    const page = doc.getPage(idx);
    const box = page.getCropBox() || page.getMediaBox();
    const nw = box.width - l - r;
    const nh = box.height - t - b;
    if (nw < 20 || nh < 20) throw new Error(`第 ${idx + 1} 页裁剪边距过大，剩余尺寸不足。`);
    page.setCropBox(box.x + l, box.y + b, nw, nh);
    page.setMediaBox(box.x + l, box.y + b, nw, nh);
  }
  const bytes = new Uint8Array(await doc.save({ useObjectStreams: true }));
  return { bytes, pageCount: doc.getPageCount(), name: `${sanitizeBaseName(file.name)}-已裁剪.pdf` };
}

// 5. N-Up Imposition (2/4/6/9 pages per sheet, ported from BentoPDF n-up-pdf-page.ts)
export async function nupPdf(file, { perSheet = 2, sheetSize = 'A4', orientation = 'auto', margin = 20, border = true } = {}) {
  const { PDFDocument, PageSizes, rgb } = await getPdfLib();
  const src = await loadPdfLibDoc(await readFileBytes(file));
  const out = await PDFDocument.create();
  const total = src.getPageCount();
  const baseSize = PageSizes[sheetSize] || PageSizes.A4;

  const gridMap = {
    2: [2, 1],
    4: [2, 2],
    6: [3, 2],
    9: [3, 3]
  };
  let [cols, rows] = gridMap[perSheet] || [2, 1];
  let [sw, sh] = baseSize;
  const wantLandscape = orientation === 'landscape' || (orientation === 'auto' && (perSheet === 2 || perSheet === 6));
  if (wantLandscape && sh > sw) [sw, sh] = [sh, sw];
  if (orientation === 'portrait' && sw > sh) [sw, sh] = [sh, sw];
  if (!wantLandscape && perSheet === 2) [cols, rows] = [1, 2];
  if (!wantLandscape && perSheet === 6) [cols, rows] = [2, 3];

  const m = Math.max(0, Number(margin) || 0);
  const gap = Math.max(6, m * 0.5);
  const cellW = (sw - m * 2 - gap * (cols - 1)) / cols;
  const cellH = (sh - m * 2 - gap * (rows - 1)) / rows;

  const embedded = await out.embedPages(src.getPages());
  const per = cols * rows;
  let sheetCount = 0;

  for (let i = 0; i < total; i += per) {
    const page = out.addPage([sw, sh]);
    sheetCount++;
    for (let slot = 0; slot < per && i + slot < total; slot++) {
      const ep = embedded[i + slot];
      const col = slot % cols;
      const row = Math.floor(slot / cols);
      const cellX = m + col * (cellW + gap);
      const cellY = sh - m - (row + 1) * cellH - row * gap;
      const scale = Math.min(cellW / ep.width, cellH / ep.height);
      const dw = ep.width * scale;
      const dh = ep.height * scale;
      const dx = cellX + (cellW - dw) / 2;
      const dy = cellY + (cellH - dh) / 2;
      page.drawPage(ep, { x: dx, y: dy, width: dw, height: dh });
      if (border) {
        page.drawRectangle({
          x: dx, y: dy, width: dw, height: dh,
          borderColor: rgb(0.75, 0.78, 0.76),
          borderWidth: 0.75
        });
      }
    }
  }
  const bytes = new Uint8Array(await out.save({ useObjectStreams: true }));
  return { bytes, pageCount: sheetCount, name: `${sanitizeBaseName(file.name)}-${perSheet}合1拼版.pdf` };
}

// 6. Standardize / Fix Page Size (ported from BentoPDF fixPageSize)
export async function fixPageSizePdf(file, { size = 'A4', orientation = 'portrait', fitMode = 'contain' } = {}) {
  const { PDFDocument, PageSizes, rgb } = await getPdfLib();
  const src = await loadPdfLibDoc(await readFileBytes(file));
  const out = await PDFDocument.create();
  let [tw, th] = PageSizes[size] || PageSizes.A4;
  if (orientation === 'landscape' && th > tw) [tw, th] = [th, tw];

  const embedded = await out.embedPages(src.getPages());
  for (const ep of embedded) {
    const page = out.addPage([tw, th]);
    page.drawRectangle({ x: 0, y: 0, width: tw, height: th, color: rgb(1, 1, 1) });
    const sx = tw / ep.width;
    const sy = th / ep.height;
    const scale = fitMode === 'cover' ? Math.max(sx, sy) : Math.min(sx, sy);
    const dw = ep.width * scale;
    const dh = ep.height * scale;
    page.drawPage(ep, { x: (tw - dw) / 2, y: (th - dh) / 2, width: dw, height: dh });
  }
  const bytes = new Uint8Array(await out.save({ useObjectStreams: true }));
  return { bytes, pageCount: embedded.length, name: `${sanitizeBaseName(file.name)}-统一${size}.pdf` };
}

// Helper: convert WebP or other raster image to PNG/JPG bytes for pdf-lib
async function imageFileToEmbeddable(file) {
  const raw = await readFileBytes(file);
  if (file.type === 'image/jpeg') return { kind: 'jpg', bytes: raw };
  if (file.type === 'image/png') return { kind: 'png', bytes: raw };
  const bmp = await createImageBitmap(file);
  try {
    const c = document.createElement('canvas');
    c.width = bmp.width;
    c.height = bmp.height;
    const ctx = c.getContext('2d');
    ctx.drawImage(bmp, 0, 0);
    const blob = await new Promise(res => c.toBlob(res, 'image/png'));
    c.width = c.height = 1;
    return { kind: 'png', bytes: new Uint8Array(await blob.arrayBuffer()) };
  } finally {
    bmp.close();
  }
}

// 7. Images to PDF
export async function imagesToPdf(files, { pageSize = 'fit', margin = 20 } = {}) {
  const { PDFDocument, PageSizes, rgb } = await getPdfLib();
  const out = await PDFDocument.create();
  const m = Math.max(0, Number(margin) || 0);

  for (const file of files) {
    const { kind, bytes } = await imageFileToEmbeddable(file);
    const img = kind === 'jpg' ? await out.embedJpg(bytes) : await out.embedPng(bytes);
    if (pageSize === 'fit') {
      const page = out.addPage([img.width + m * 2, img.height + m * 2]);
      page.drawRectangle({ x: 0, y: 0, width: page.getWidth(), height: page.getHeight(), color: rgb(1, 1, 1) });
      page.drawImage(img, { x: m, y: m, width: img.width, height: img.height });
    } else {
      let [pw, ph] = pageSize === 'A4-L' ? [PageSizes.A4[1], PageSizes.A4[0]] : (PageSizes[pageSize] || PageSizes.A4);
      const page = out.addPage([pw, ph]);
      page.drawRectangle({ x: 0, y: 0, width: pw, height: ph, color: rgb(1, 1, 1) });
      const aw = Math.max(10, pw - m * 2);
      const ah = Math.max(10, ph - m * 2);
      const scale = Math.min(aw / img.width, ah / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      page.drawImage(img, { x: (pw - dw) / 2, y: (ph - dh) / 2, width: dw, height: dh });
    }
  }
  const bytes = new Uint8Array(await out.save({ useObjectStreams: true }));
  return { bytes, pageCount: files.length, name: `图片转PDF(${files.length}页).pdf` };
}

// 8. PDF to Images
export async function pdfToImages(file, { format = 'jpeg', scale = 2, quality = 0.9, range = '', onProgress } = {}) {
  const pdfjs = await getPdfJs();
  const raw = await readFileBytes(file);
  const pdf = await pdfjs.getDocument({ data: raw.slice() }).promise;
  const base = sanitizeBaseName(file.name);
  const ext = format === 'jpeg' ? 'jpg' : format;
  const mime = 'image/' + format;

  try {
    const indices = parsePageRange(range, pdf.numPages);
    if (!indices.length) throw new Error('所选页码范围无效。');
    const outputs = [];
    for (let k = 0; k < indices.length; k++) {
      const pageNum = indices[k] + 1;
      if (onProgress) onProgress(k + 1, indices.length, `正在渲染第 ${pageNum} 页…`);
      const page = await pdf.getPage(pageNum);
      const vp = page.getViewport({ scale: Number(scale) || 2 });
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(vp.width));
      canvas.height = Math.max(1, Math.round(vp.height));
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
      const blob = await new Promise((ok, fail) =>
        canvas.toBlob(b => (b ? ok(b) : fail(new Error('图片编码失败'))), mime, Number(quality) || 0.9)
      );
      const w = canvas.width, h = canvas.height;
      canvas.width = canvas.height = 1;
      outputs.push({ name: `${base}-第${String(pageNum).padStart(2, '0')}页.${ext}`, blob, width: w, height: h });
    }
    return outputs;
  } finally {
    await pdf.destroy();
  }
}

// 9. Extract PDF Text / Markdown
export async function extractPdfText(file, { format = 'txt', range = '', onProgress } = {}) {
  const pdfjs = await getPdfJs();
  const raw = await readFileBytes(file);
  const pdf = await pdfjs.getDocument({ data: raw.slice() }).promise;
  try {
    const indices = parsePageRange(range, pdf.numPages);
    if (!indices.length) throw new Error('所选页码范围无效。');
    const blocks = [];
    for (let k = 0; k < indices.length; k++) {
      const pageNum = indices[k] + 1;
      if (onProgress) onProgress(k + 1, indices.length, `正在提取第 ${pageNum} 页文本…`);
      const page = await pdf.getPage(pageNum);
      const content = await page.getTextContent();
      let lines = [];
      let currentLine = '';
      let lastY = null;
      for (const item of content.items) {
        if (!('str' in item)) continue;
        const y = Math.round(item.transform[5]);
        if (lastY !== null && Math.abs(y - lastY) > 4) {
          if (currentLine.trim()) lines.push(currentLine.trim());
          currentLine = item.str;
        } else {
          currentLine += (currentLine && !currentLine.endsWith(' ') && item.str && !item.str.startsWith(' ') ? ' ' : '') + item.str;
        }
        lastY = y;
      }
      if (currentLine.trim()) lines.push(currentLine.trim());
      const body = lines.join('\n');
      if (format === 'md') {
        blocks.push(`## 第 ${pageNum} 页\n\n${body || '（此页无可选中文本）'}`);
      } else {
        blocks.push(`=== 第 ${pageNum} 页 ===\n${body || '（此页无可选中文本）'}`);
      }
    }
    const text = blocks.join('\n\n');
    const ext = format === 'md' ? 'md' : 'txt';
    return { text, pageCount: indices.length, name: `${sanitizeBaseName(file.name)}-提取文本.${ext}` };
  } finally {
    await pdf.destroy();
  }
}

// 10. Text / Markdown to PDF (renders CJK/Unicode crisply via high-DPI Canvas -> PDF)
export async function textToPdf(text, { title = '', pageSize = 'A4', fontSize = 15, margin = 42 } = {}) {
  const clean = (text || '').replace(/\r\n/g, '\n');
  if (!clean.trim()) throw new Error('请先输入要转换的文本内容。');
  const { PDFDocument, PageSizes } = await getPdfLib();
  const [pw, ph] = PageSizes[pageSize] || PageSizes.A4;
  const dpiScale = 2;
  const cw = Math.round(pw * dpiScale);
  const ch = Math.round(ph * dpiScale);
  const m = Math.max(20, Number(margin) || 42) * dpiScale;
  const fs = Math.max(10, Math.min(30, Number(fontSize) || 15)) * dpiScale;
  const lh = Math.round(fs * 1.68);
  const font = `${fs}px system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif`;
  const titleFont = `700 ${Math.round(fs * 1.4)}px system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif`;

  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d');
  const maxLineW = cw - m * 2;
  const wrapped = [];

  if (title.trim()) {
    wrapped.push({ text: title.trim(), isTitle: true });
    wrapped.push({ text: '', isSpacer: true });
  }

  mctx.font = font;
  for (const para of clean.split('\n')) {
    if (!para) {
      wrapped.push({ text: '' });
      continue;
    }
    let line = '';
    for (const chChar of para) {
      const test = line + chChar;
      if (mctx.measureText(test).width > maxLineW && line) {
        wrapped.push({ text: line });
        line = chChar;
      } else {
        line = test;
      }
    }
    if (line) wrapped.push({ text: line });
  }

  const out = await PDFDocument.create();
  const c = document.createElement('canvas');
  c.width = cw;
  c.height = ch;
  const ctx = c.getContext('2d');

  let idx = 0;
  let pageCount = 0;
  while (idx < wrapped.length || pageCount === 0) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = '#1d2925';
    ctx.textBaseline = 'top';
    let y = m;

    while (idx < wrapped.length) {
      const row = wrapped[idx];
      const step = row.isTitle ? Math.round(lh * 1.45) : (row.isSpacer ? Math.round(lh * 0.5) : lh);
      if (y + step > ch - m && y > m) break;
      if (row.text) {
        ctx.font = row.isTitle ? titleFont : font;
        ctx.fillText(row.text, m, y);
      }
      y += step;
      idx++;
    }

    const blob = await new Promise(res => c.toBlob(res, 'image/jpeg', 0.92));
    const jpg = await out.embedJpg(new Uint8Array(await blob.arrayBuffer()));
    const page = out.addPage([pw, ph]);
    page.drawImage(jpg, { x: 0, y: 0, width: pw, height: ph });
    pageCount++;
  }
  c.width = c.height = 1;

  const bytes = new Uint8Array(await out.save({ useObjectStreams: true }));
  const base = sanitizeBaseName(title || '文本转PDF');
  return { bytes, pageCount, name: `${base}.pdf` };
}

// Helper: render text stamp to crisp transparent PNG (100% CJK compatible)
async function renderTextStampPng(text, { fontSize = 36, color = '#176550', bold = true } = {}) {
  const scale = 3;
  const px = Math.max(10, fontSize) * scale;
  const font = `${bold ? '700' : '500'} ${px}px system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif`;
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d');
  ctx.font = font;
  const tw = Math.ceil(ctx.measureText(text).width);
  const pad = Math.ceil(px * 0.35);
  c.width = Math.max(16, tw + pad * 2);
  c.height = Math.max(16, Math.ceil(px * 1.45) + pad);
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, c.width / 2, c.height / 2);
  const blob = await new Promise(res => c.toBlob(res, 'image/png'));
  const wPt = c.width / scale;
  const hPt = c.height / scale;
  c.width = c.height = 1;
  return { bytes: new Uint8Array(await blob.arrayBuffer()), width: wPt, height: hPt };
}

// 11. Add Watermark (Text w/ CJK support or Image, Single or Tiled — BentoPDF layout)
export async function addWatermarkPdf(file, opts) {
  const { degrees } = await getPdfLib();
  const doc = await loadPdfLibDoc(await readFileBytes(file));
  const indices = parsePageRange(opts.range || '', doc.getPageCount());
  if (!indices.length) throw new Error('所选页码范围为空。');

  let embedded;
  let sw, sh;
  if (opts.type === 'image' && opts.imageFile) {
    const imgData = await imageFileToEmbeddable(opts.imageFile);
    embedded = imgData.kind === 'jpg' ? await doc.embedJpg(imgData.bytes) : await doc.embedPng(imgData.bytes);
    const targetW = Math.max(40, Math.min(480, Number(opts.imageWidth) || 180));
    const ratio = targetW / embedded.width;
    sw = targetW;
    sh = embedded.height * ratio;
  } else {
    const label = (opts.text || '').trim();
    if (!label) throw new Error('请输入水印文字。');
    const stamp = await renderTextStampPng(label, {
      fontSize: Number(opts.fontSize) || 34,
      color: opts.color || '#176550',
      bold: true
    });
    embedded = await doc.embedPng(stamp.bytes);
    sw = stamp.width;
    sh = stamp.height;
  }

  const angle = Number(opts.angle ?? -35);
  const rad = (angle * Math.PI) / 180;
  const opacity = Math.max(0.05, Math.min(1, Number(opts.opacity ?? 0.25)));
  const tiled = opts.layout === 'tile';

  const drawCentered = (page, cx, cy) => {
    const x = cx - (sw / 2) * Math.cos(rad) + (sh / 2) * Math.sin(rad);
    const y = cy - (sw / 2) * Math.sin(rad) - (sh / 2) * Math.cos(rad);
    page.drawImage(embedded, { x, y, width: sw, height: sh, rotate: degrees(angle), opacity });
  };

  for (const idx of indices) {
    const page = doc.getPage(idx);
    const { width, height } = page.getSize();
    if (!tiled) {
      drawCentered(page, width / 2, height / 2);
    } else {
      const stepX = Math.max(sw * 1.25, 160);
      const stepY = Math.max(sh * 2.4, 150);
      for (let cy = stepY * 0.5; cy < height + stepY * 0.3; cy += stepY) {
        const offset = Math.round(cy / stepY) % 2 ? stepX * 0.45 : 0;
        for (let cx = stepX * 0.4 - offset; cx < width + stepX * 0.4; cx += stepX) {
          drawCentered(page, cx, cy);
        }
      }
    }
  }

  const bytes = new Uint8Array(await doc.save({ useObjectStreams: true }));
  return { bytes, pageCount: doc.getPageCount(), name: `${sanitizeBaseName(file.name)}-已加水印.pdf` };
}

// 12. Add Page Numbers (supports Chinese formats via crisp PNG stamp)
export async function addPageNumbersPdf(file, {
  position = 'bottom-center',
  format = 'simple',
  startNum = 1,
  fontSize = 12,
  margin = 24,
  color = '#33463f'
} = {}) {
  const doc = await loadPdfLibDoc(await readFileBytes(file));
  const total = doc.getPageCount();
  const start = Math.max(1, parseInt(startNum, 10) || 1);
  const m = Math.max(8, Number(margin) || 24);
  const fs = Math.max(8, Math.min(32, Number(fontSize) || 12));

  for (let i = 0; i < total; i++) {
    const page = doc.getPage(i);
    const { width, height } = page.getSize();
    const num = start + i;
    const totalDisplay = start + total - 1;
    let label = String(num);
    if (format === 'slash') label = `${num} / ${totalDisplay}`;
    else if (format === 'zh-simple') label = `第 ${num} 页`;
    else if (format === 'zh-total') label = `第 ${num} 页 / 共 ${totalDisplay} 页`;

    const stamp = await renderTextStampPng(label, { fontSize: fs, color, bold: false });
    const img = await doc.embedPng(stamp.bytes);
    let x = (width - stamp.width) / 2;
    if (position.endsWith('left')) x = m;
    else if (position.endsWith('right')) x = width - stamp.width - m;
    const y = position.startsWith('top') ? height - stamp.height - m : m;
    page.drawImage(img, { x, y, width: stamp.width, height: stamp.height });
  }

  const bytes = new Uint8Array(await doc.save({ useObjectStreams: true }));
  return { bytes, pageCount: total, name: `${sanitizeBaseName(file.name)}-已加页码.pdf` };
}

// 13. Sign PDF (stamp handwritten signature PNG onto chosen page)
export async function signPdf(file, { pngBytes, pageNum = 1, xRatio = 0.72, yRatio = 0.85, widthRatio = 0.24 } = {}) {
  const doc = await loadPdfLibDoc(await readFileBytes(file));
  const total = doc.getPageCount();
  const idx = Math.max(0, Math.min(total - 1, (parseInt(pageNum, 10) || 1) - 1));
  const page = doc.getPage(idx);
  const { width, height } = page.getSize();
  const sig = await doc.embedPng(pngBytes);
  const dw = width * Math.max(0.08, Math.min(0.8, Number(widthRatio) || 0.24));
  const dh = (sig.height / sig.width) * dw;
  const x = Math.max(4, Math.min(width - dw - 4, width * xRatio - dw / 2));
  const y = Math.max(4, Math.min(height - dh - 4, height * (1 - yRatio) - dh / 2));
  page.drawImage(sig, { x, y, width: dw, height: dh });
  const bytes = new Uint8Array(await doc.save({ useObjectStreams: true }));
  return { bytes, pageCount: total, name: `${sanitizeBaseName(file.name)}-已签署.pdf` };
}

// 14. Visual Effects: Grayscale / Invert Colors / Scanner Look
export async function effectPdf(file, { effect = 'grayscale', scale = 1.6, onProgress } = {}) {
  const pdfjs = await getPdfJs();
  const { PDFDocument } = await getPdfLib();
  const raw = await readFileBytes(file);
  const pdf = await pdfjs.getDocument({ data: raw.slice() }).promise;
  const out = await PDFDocument.create();

  try {
    for (let i = 1; i <= pdf.numPages; i++) {
      if (onProgress) onProgress(i, pdf.numPages, `正在处理第 ${i} / ${pdf.numPages} 页…`);
      const page = await pdf.getPage(i);
      const vp0 = page.getViewport({ scale: 1 });
      const vp = page.getViewport({ scale: Number(scale) || 1.6 });
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(vp.width));
      canvas.height = Math.max(1, Math.round(vp.height));
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;

      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const d = imgData.data;
      for (let p = 0; p < d.length; p += 4) {
        const r = d[p], g = d[p + 1], b = d[p + 2];
        if (effect === 'grayscale') {
          const lum = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
          d[p] = d[p + 1] = d[p + 2] = lum;
        } else if (effect === 'invert') {
          d[p] = 255 - r;
          d[p + 1] = 255 - g;
          d[p + 2] = 255 - b;
        } else if (effect === 'scan') {
          let lum = 0.299 * r + 0.587 * g + 0.114 * b;
          lum = Math.max(0, Math.min(255, (lum - 128) * 1.45 + 138));
          if (lum > 225) lum = 255;
          d[p] = d[p + 1] = d[p + 2] = Math.round(lum);
        }
      }
      ctx.putImageData(imgData, 0, 0);

      const blob = await new Promise(res => canvas.toBlob(res, 'image/jpeg', 0.86));
      canvas.width = canvas.height = 1;
      const jpg = await out.embedJpg(new Uint8Array(await blob.arrayBuffer()));
      const outPage = out.addPage([vp0.width, vp0.height]);
      outPage.drawImage(jpg, { x: 0, y: 0, width: vp0.width, height: vp0.height });
    }
    const bytes = new Uint8Array(await out.save({ useObjectStreams: true }));
    const tag = effect === 'grayscale' ? '灰度' : effect === 'invert' ? '夜间反色' : '扫描增强';
    return { bytes, pageCount: pdf.numPages, name: `${sanitizeBaseName(file.name)}-${tag}.pdf` };
  } finally {
    await pdf.destroy();
  }
}

// 15. Compress PDF (Lossless structure optimization OR Raster JPEG re-compression)
export async function compressPdf(file, { mode = 'balanced', quality = 0.68, dpi = 130, onProgress } = {}) {
  const raw = await readFileBytes(file);

  if (mode === 'lossless') {
    if (onProgress) onProgress(1, 2, '正在通过 QPDF 优化对象流与压缩结构…');
    try {
      const qpdf = await getQpdf();
      const inName = '/in_c_' + Date.now() + '.pdf';
      const outName = '/out_c_' + Date.now() + '.pdf';
      qpdf.FS.writeFile(inName, raw);
      try {
        qpdf.callMain([inName, '--object-streams=generate', '--compress-streams=y', '--recompress-flate', outName]);
        const outBytes = new Uint8Array(qpdf.FS.readFile(outName));
        return { bytes: outBytes, originalSize: raw.length, name: `${sanitizeBaseName(file.name)}-无损压缩.pdf` };
      } finally {
        try { qpdf.FS.unlink(inName); } catch {}
        try { qpdf.FS.unlink(outName); } catch {}
      }
    } catch {
      const doc = await loadPdfLibDoc(raw);
      const outBytes = new Uint8Array(await doc.save({ useObjectStreams: true }));
      return { bytes: outBytes, originalSize: raw.length, name: `${sanitizeBaseName(file.name)}-无损压缩.pdf` };
    }
  }

  // Resample mode (balanced / strong / custom)
  const pdfjs = await getPdfJs();
  const { PDFDocument } = await getPdfLib();
  const targetDpi = mode === 'strong' ? 96 : mode === 'balanced' ? 144 : Math.max(72, Math.min(240, Number(dpi) || 130));
  const targetQ = mode === 'strong' ? 0.5 : mode === 'balanced' ? 0.72 : Math.max(0.25, Math.min(0.95, Number(quality) || 0.68));
  const scale = targetDpi / 72;

  const pdf = await pdfjs.getDocument({ data: raw.slice() }).promise;
  const out = await PDFDocument.create();
  try {
    for (let i = 1; i <= pdf.numPages; i++) {
      if (onProgress) onProgress(i, pdf.numPages, `正在重采样压缩第 ${i} / ${pdf.numPages} 页…`);
      const page = await pdf.getPage(i);
      const vp0 = page.getViewport({ scale: 1 });
      const vp = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(vp.width));
      canvas.height = Math.max(1, Math.round(vp.height));
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
      const blob = await new Promise(res => canvas.toBlob(res, 'image/jpeg', targetQ));
      canvas.width = canvas.height = 1;
      const jpg = await out.embedJpg(new Uint8Array(await blob.arrayBuffer()));
      const outPage = out.addPage([vp0.width, vp0.height]);
      outPage.drawImage(jpg, { x: 0, y: 0, width: vp0.width, height: vp0.height });
    }
    const outBytes = new Uint8Array(await out.save({ useObjectStreams: true }));
    return { bytes: outBytes, originalSize: raw.length, pageCount: pdf.numPages, name: `${sanitizeBaseName(file.name)}-已压缩.pdf` };
  } finally {
    await pdf.destroy();
  }
}

// 16A. QPDF Encrypt / Unlock / Linearize-Repair
export async function runQpdfAction(file, action, { userPassword = '', ownerPassword = '' } = {}) {
  const raw = await readFileBytes(file);
  const qpdf = await getQpdf();
  const stamp = Date.now() + '_' + Math.random().toString(36).slice(2, 6);
  const inPath = `/in_${stamp}.pdf`;
  const outPath = `/out_${stamp}.pdf`;
  qpdf.FS.writeFile(inPath, raw);

  try {
    let args;
    let suffix;
    if (action === 'encrypt') {
      if (!userPassword && !ownerPassword) throw new Error('请至少填写打开密码或权限密码。');
      const u = userPassword || '';
      const o = ownerPassword || userPassword;
      args = [inPath, '--encrypt', u, o, '256', '--', outPath];
      suffix = '已加密';
    } else if (action === 'decrypt') {
      args = userPassword
        ? [`--password=${userPassword}`, '--decrypt', inPath, outPath]
        : ['--decrypt', inPath, outPath];
      suffix = '已解密';
    } else {
      args = ['--linearize', inPath, outPath];
      suffix = '已修复优化';
    }

    const code = qpdf.callMain(args);
    if (code !== 0 && code !== 3) {
      throw new Error(action === 'decrypt' ? '解密失败，请检查密码是否正确。' : '处理失败，请检查文件是否有效。');
    }
    const outBytes = new Uint8Array(qpdf.FS.readFile(outPath));
    return { bytes: outBytes, name: `${sanitizeBaseName(file.name)}-${suffix}.pdf` };
  } catch (err) {
    const msg = String(err?.message || err);
    if (/password/i.test(msg)) throw new Error('密码不正确，无法解密该 PDF。');
    throw err instanceof Error ? err : new Error(msg);
  } finally {
    try { qpdf.FS.unlink(inPath); } catch {}
    try { qpdf.FS.unlink(outPath); } catch {}
  }
}

// 16B. Read / Edit / Strip Metadata
export async function readPdfMetadata(file) {
  const doc = await loadPdfLibDoc(await readFileBytes(file));
  return {
    pageCount: doc.getPageCount(),
    title: doc.getTitle() || '',
    author: doc.getAuthor() || '',
    subject: doc.getSubject() || '',
    keywords: doc.getKeywords() || '',
    creator: doc.getCreator() || '',
    producer: doc.getProducer() || ''
  };
}

export async function updatePdfMetadata(file, meta, { strip = false } = {}) {
  const doc = await loadPdfLibDoc(await readFileBytes(file));
  if (strip) {
    doc.setTitle('');
    doc.setAuthor('');
    doc.setSubject('');
    doc.setKeywords([]);
    doc.setCreator('');
    doc.setProducer('');
  } else {
    doc.setTitle(meta.title || '');
    doc.setAuthor(meta.author || '');
    doc.setSubject(meta.subject || '');
    doc.setKeywords((meta.keywords || '').split(/[,，]/).map(s => s.trim()).filter(Boolean));
    doc.setCreator(meta.creator || '');
    doc.setProducer(meta.producer || '');
  }
  const bytes = new Uint8Array(await doc.save({ useObjectStreams: true }));
  return {
    bytes,
    pageCount: doc.getPageCount(),
    name: `${sanitizeBaseName(file.name)}-${strip ? '已清除元数据' : '已更新元数据'}.pdf`
  };
}
