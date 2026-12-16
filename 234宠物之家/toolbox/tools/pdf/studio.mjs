// BentoPDF Toolkit UI (ported from alam00000/bentopdf, AGPL-3.0)
// Pure Canvas virtual keys for all interactive actions; semantic HTML for file/text/select/range inputs and download links.

import { createKey } from '../keys.mjs';
import {
  formatBytes,
  getPdfPageCount,
  renderPageToCanvas,
  renderAllThumbnails,
  mergePdfs,
  splitPdf,
  organizePdf,
  cropPdf,
  nupPdf,
  fixPageSizePdf,
  imagesToPdf,
  pdfToImages,
  extractPdfText,
  textToPdf,
  addWatermarkPdf,
  addPageNumbersPdf,
  signPdf,
  effectPdf,
  compressPdf,
  runQpdfAction,
  readPdfMetadata,
  updatePdfMetadata
} from './engine.mjs';

const CATEGORIES = [
  { id: 'all', label: '全部工具' },
  { id: 'organize', label: '组织与管理' },
  { id: 'convert', label: '格式转换' },
  { id: 'edit', label: '编辑与增强' },
  { id: 'security', label: '优化与安全' }
];

export const PDF_TOOLS = [
  { id: 'merge', cat: 'organize', icon: 'merge', accent: '#176550', badge: '热门', name: '合并 PDF', sub: '多份 PDF 自由排序合并为单个文件', accept: '.pdf,application/pdf', multi: true },
  { id: 'split', cat: 'organize', icon: 'split', accent: '#176550', badge: '热门', name: '拆分 / 提取 PDF', sub: '按页码范围提取、每 N 页或逐页拆包', accept: '.pdf,application/pdf', multi: false },
  { id: 'organize', cat: 'organize', icon: 'organize', accent: '#176550', badge: '可视化', name: '页面整理与旋转', sub: '缩略图直观重排、旋转、复制、删页与插空白页', accept: '.pdf,application/pdf', multi: false },
  { id: 'crop', cat: 'organize', icon: 'crop', accent: '#1d6f5a', badge: '', name: '裁剪页边距', sub: '按毫米或磅统一裁切页面四周留白', accept: '.pdf,application/pdf', multi: false },
  { id: 'nup', cat: 'organize', icon: 'nup', accent: '#1d6f5a', badge: '打印省纸', name: '多页合一拼版', sub: '2/4/6/9 页同版排列到单张纸面', accept: '.pdf,application/pdf', multi: false },
  { id: 'fix-size', cat: 'organize', icon: 'size', accent: '#1d6f5a', badge: '', name: '统一页面尺寸', sub: '批量规范所有页面为 A4 / A3 / A5 / Letter', accept: '.pdf,application/pdf', multi: false },

  { id: 'img2pdf', cat: 'convert', icon: 'img2pdf', accent: '#256353', badge: '热门', name: '图片转 PDF', sub: '多张 JPG / PNG / WebP 排序生成 PDF', accept: 'image/jpeg,image/png,image/webp', multi: true },
  { id: 'pdf2img', cat: 'convert', icon: 'pdf2img', accent: '#256353', badge: '热门', name: 'PDF 转图片', sub: '高清导出 JPG / PNG / WebP 并一键打包 ZIP', accept: '.pdf,application/pdf', multi: false },
  { id: 'pdf2txt', cat: 'convert', icon: 'text', accent: '#256353', badge: '', name: 'PDF 提取文本', sub: '逐页抽取可编辑文本或 Markdown', accept: '.pdf,application/pdf', multi: false },
  { id: 'txt2pdf', cat: 'convert', icon: 'edit', accent: '#256353', badge: '中文兼容', name: '文本转 PDF', sub: '输入中文文档或笔记直接排版导出 PDF', accept: '', multi: false },

  { id: 'watermark', cat: 'edit', icon: 'watermark', accent: '#8e4e26', badge: '中文支持', name: '添加水印', sub: '支持中文文字或图片水印，单居中或全页平铺', accept: '.pdf,application/pdf', multi: false },
  { id: 'page-numbers', cat: 'edit', icon: 'hash', accent: '#8e4e26', badge: '', name: '添加页码', sub: '六方位页码排版，支持「第 1 页 / 共 N 页」', accept: '.pdf,application/pdf', multi: false },
  { id: 'sign', cat: 'edit', icon: 'pen', accent: '#8e4e26', badge: '手写板', name: '手写签名', sub: '触控/鼠标绘制笔迹，实时定位盖章到页面', accept: '.pdf,application/pdf', multi: false },
  { id: 'effect', cat: 'edit', icon: 'contrast', accent: '#8e4e26', badge: '', name: '灰度 / 反色 / 扫描', sub: '黑白省墨、夜间反色或扫描文档增强', accept: '.pdf,application/pdf', multi: false },

  { id: 'compress', cat: 'security', icon: 'compress', accent: '#9a412a', badge: '热门', name: '压缩 PDF', sub: 'QPDF 无损结构压缩或智能重采样大幅瘦身', accept: '.pdf,application/pdf', multi: false },
  { id: 'security', cat: 'security', icon: 'lock', accent: '#9a412a', badge: 'QPDF', name: '加密 / 解密 / 元数据', sub: 'AES-256 加密、解除密码、编辑元数据与修复', accept: '.pdf,application/pdf', multi: false }
];

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) node.setAttribute(k, v === true ? '' : String(v));
  }
  for (const child of children) {
    if (child != null && child !== false) node.append(child);
  }
  return node;
}

export function mountPdfStudio(container, { onToolChange } = {}) {
  let activeCategory = 'all';
  let searchQuery = '';
  let currentTool = null;
  let busy = false;
  let selectedFiles = [];
  let blobUrls = [];
  let organizeItems = [];
  let watermarkImageFile = null;
  let securityMode = 'encrypt';
  let sigColor = '#142923';
  let sigDirty = false;
  let sigPreviewBg = null;
  let sigPageTotal = 1;

  function revokeUrls() {
    blobUrls.forEach(u => URL.revokeObjectURL(u));
    blobUrls = [];
  }

  function makeUrl(blob) {
    const u = URL.createObjectURL(blob);
    blobUrls.push(u);
    return u;
  }

  function clearWorkspaceState() {
    revokeUrls();
    selectedFiles = [];
    organizeItems = [];
    watermarkImageFile = null;
    sigDirty = false;
    sigPreviewBg = null;
    sigPageTotal = 1;
  }

  // Root views
  const launcherView = el('div', { class: 'pdf-launcher stack' });
  const workspaceView = el('div', { class: 'pdf-workspace stack', hidden: true });
  container.replaceChildren(launcherView, workspaceView);

  // --- LAUNCHER VIEW ---
  const heroBar = el('div', { class: 'panel pdf-hero' },
    el('div', { class: 'pdf-hero-copy' },
      el('div', { class: 'pdf-badges' },
        el('span', { class: 'pdf-badge pdf-badge-main', text: 'BentoPDF 移植版' }),
        el('span', { class: 'pdf-badge', text: '16 项实用工具' }),
        el('span', { class: 'pdf-badge', text: '100% 浏览器本地处理 · 零上传' })
      ),
      el('h2', { text: 'PDF 全能工具箱' }),
      el('p', { text: '集成 pdf-lib、PDF.js 与 QPDF WebAssembly 引擎，支持合并拆分、可视化页面整理、水印页码、手写签名、压缩瘦身与 AES-256 加密。' })
    ),
    el('div', { class: 'pdf-search-wrap' },
      el('label', { class: 'pdf-search-label' },
        el('span', { class: 'sr-only', text: '搜索 PDF 工具' }),
        el('input', {
          type: 'search',
          id: 'pdf-tool-search',
          placeholder: '搜索 PDF 工具，如：合并、压缩、水印、加密、转图片…',
          oninput: e => {
            searchQuery = e.target.value.trim().toLowerCase();
            renderToolGrid();
          }
        })
      )
    )
  );

  const catRow = el('div', { class: 'pdf-cat-row', role: 'group', 'aria-label': '工具分类筛选' });
  const catKeys = CATEGORIES.map(cat => {
    const count = cat.id === 'all' ? PDF_TOOLS.length : PDF_TOOLS.filter(t => t.cat === cat.id).length;
    const key = createKey({
      label: `${cat.label} (${count})`,
      variant: 'chip',
      active: cat.id === activeCategory,
      height: 36,
      className: 'pdf-cat-key'
    }, () => {
      activeCategory = cat.id;
      catKeys.forEach((k, idx) => k.update({ active: CATEGORIES[idx].id === activeCategory }));
      renderToolGrid();
    });
    catRow.append(key);
    return key;
  });

  const toolGrid = el('div', { class: 'pdf-grid' });
  const emptyHint = el('p', { class: 'pdf-empty-hint', hidden: true, text: '没有找到匹配的 PDF 工具，换个关键词试试。' });

  function renderToolGrid() {
    const list = PDF_TOOLS.filter(t => {
      if (activeCategory !== 'all' && t.cat !== activeCategory) return false;
      if (!searchQuery) return true;
      return (t.name + ' ' + t.sub + ' ' + t.id + ' ' + t.badge).toLowerCase().includes(searchQuery);
    });
    emptyHint.hidden = list.length > 0;
    const nodes = list.map(tool => createKey({
      label: tool.name,
      sub: tool.sub,
      badge: tool.badge,
      icon: tool.icon,
      accent: tool.accent,
      variant: 'tool',
      height: 82,
      className: 'pdf-tool-card',
      ariaLabel: `${tool.name}：${tool.sub}`
    }, () => openTool(tool.id, true)));
    toolGrid.replaceChildren(...nodes);
  }

  launcherView.append(heroBar, catRow, toolGrid, emptyHint);
  renderToolGrid();

  // --- WORKSPACE VIEW ---
  function openLauncher(pushHash = false) {
    if (busy) return;
    clearWorkspaceState();
    currentTool = null;
    workspaceView.hidden = true;
    launcherView.hidden = false;
    workspaceView.replaceChildren();
    if (pushHash && onToolChange) onToolChange('');
  }

  function openTool(toolId, pushHash = false) {
    if (busy) return;
    const tool = PDF_TOOLS.find(t => t.id === toolId);
    if (!tool) {
      openLauncher(pushHash);
      return;
    }
    clearWorkspaceState();
    currentTool = tool;
    launcherView.hidden = true;
    workspaceView.hidden = false;
    if (pushHash && onToolChange) onToolChange(tool.id);
    buildWorkspace(tool);
  }

  function buildWorkspace(tool) {
    workspaceView.replaceChildren();

    const backKey = createKey({
      label: '全部 PDF 工具',
      icon: 'back',
      variant: 'subtle',
      width: 148,
      height: 40
    }, () => openLauncher(true));

    const resetKey = createKey({
      label: '清空重置',
      icon: 'reset',
      variant: 'subtle',
      width: 112,
      height: 40
    }, () => {
      if (!busy) buildWorkspace(tool);
    });

    const topBar = el('div', { class: 'panel pdf-ws-head' },
      el('div', { class: 'row between' },
        el('div', { class: 'row' }, backKey),
        resetKey
      ),
      el('div', { class: 'pdf-ws-title' },
        el('h2', { text: tool.name }),
        el('p', { text: tool.sub })
      )
    );

    const cols = el('div', { class: 'cols pdf-ws-cols' });
    const leftPanel = el('div', { class: 'panel stack pdf-ws-left' });
    const rightPanel = el('div', { class: 'panel stack pdf-ws-right' });
    cols.append(leftPanel, rightPanel);
    workspaceView.append(topBar, cols);

    const statusEl = el('p', { class: 'notice pdf-status', role: 'status' });
    const fileListEl = el('div', { class: 'pdf-file-list' });
    const optionsHost = el('div', { class: 'stack pdf-options' });
    const previewHead = el('div', { class: 'row between' }, el('h3', { text: '预览与处理结果' }));
    const rightBody = el('div', { class: 'stack pdf-right-body' },
      el('div', { class: 'pdf-placeholder', text: tool.id === 'txt2pdf' ? '输入文本后点击左侧按钮，将在此处生成并下载 PDF。' : '选择文件后，可在此查看预览、整理页面或下载结果。' })
    );
    rightPanel.append(previewHead, rightBody);

    // File upload area (except txt2pdf)
    let fileInput = null;
    if (tool.id !== 'txt2pdf') {
      const isImg = tool.id === 'img2pdf';
      fileInput = el('input', {
        type: 'file',
        accept: tool.accept,
        multiple: tool.multi
      });
      const dropLabel = el('label', { class: 'pdf-drop' },
        el('span', { text: isImg ? '＋ 选择图片（可多选）' : (tool.multi ? '＋ 选择多个 PDF 文件' : '＋ 选择 PDF 文件') }),
        el('small', { text: isImg ? '支持 JPG、PNG、WebP，可拖拽至此' : '支持点击或直接拖入 PDF 文件，纯本地不上传' }),
        fileInput
      );
      dropLabel.addEventListener('dragover', e => {
        e.preventDefault();
        dropLabel.classList.add('is-over');
      });
      dropLabel.addEventListener('dragleave', () => dropLabel.classList.remove('is-over'));
      dropLabel.addEventListener('drop', e => {
        e.preventDefault();
        dropLabel.classList.remove('is-over');
        if (e.dataTransfer?.files?.length) handleFileAdd(e.dataTransfer.files);
      });
      fileInput.addEventListener('change', e => {
        if (e.target.files?.length) handleFileAdd(e.target.files);
        e.target.value = '';
      });
      leftPanel.append(dropLabel, fileListEl);
    }

    // Tool-specific options & hooks
    const ctx = buildToolOptions(tool, optionsHost, rightBody, statusEl);
    const runKey = createKey({
      label: ctx.actionLabel || '开始处理',
      icon: 'play',
      variant: 'primary',
      height: 46,
      className: 'pdf-run-key'
    }, () => executeTool());

    leftPanel.append(optionsHost, runKey, statusEl);

    function setBusy(flag, msg) {
      busy = flag;
      backKey.update({ disabled: flag });
      resetKey.update({ disabled: flag });
      runKey.update({ disabled: flag, label: flag ? '处理中…' : (ctx.actionLabel || '开始处理') });
      if (msg !== undefined) statusEl.textContent = msg;
    }

    function renderSelectedFiles() {
      fileListEl.replaceChildren();
      selectedFiles.forEach((entry, idx) => {
        const metaText = entry.pages != null
          ? `${formatBytes(entry.file.size)} · ${entry.pages} 页`
          : formatBytes(entry.file.size);
        const actions = el('div', { class: 'row pdf-file-actions' });
        if (tool.multi && selectedFiles.length > 1) {
          actions.append(
            createKey({ icon: 'up', variant: 'mini', width: 30, height: 30, disabled: idx === 0, ariaLabel: '上移 ' + entry.file.name }, () => {
              if (idx > 0 && !busy) {
                [selectedFiles[idx - 1], selectedFiles[idx]] = [selectedFiles[idx], selectedFiles[idx - 1]];
                renderSelectedFiles();
              }
            }),
            createKey({ icon: 'down', variant: 'mini', width: 30, height: 30, disabled: idx === selectedFiles.length - 1, ariaLabel: '下移 ' + entry.file.name }, () => {
              if (idx < selectedFiles.length - 1 && !busy) {
                [selectedFiles[idx + 1], selectedFiles[idx]] = [selectedFiles[idx], selectedFiles[idx + 1]];
                renderSelectedFiles();
              }
            })
          );
        }
        actions.append(
          createKey({ icon: 'trash', variant: 'mini', width: 30, height: 30, ariaLabel: '移除 ' + entry.file.name }, () => {
            if (!busy) {
              selectedFiles.splice(idx, 1);
              renderSelectedFiles();
              if (ctx.onFilesUpdated) ctx.onFilesUpdated(selectedFiles);
            }
          })
        );
        const row = el('div', { class: 'pdf-file-row' },
          el('div', { class: 'pdf-file-info' },
            el('b', { text: `${idx + 1}. ${entry.file.name}` }),
            el('small', { text: metaText })
          ),
          actions
        );
        fileListEl.append(row);
      });
    }

    async function handleFileAdd(fileList) {
      if (busy) return;
      const incoming = [...fileList];
      const isImg = tool.id === 'img2pdf';
      const valid = incoming.filter(f => isImg
        ? /^image\/(jpeg|png|webp)$/.test(f.type)
        : (f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf'))
      );
      if (!valid.length) {
        statusEl.textContent = isImg ? '请选择 JPG、PNG 或 WebP 图片。' : '请选择有效的 PDF 文件。';
        return;
      }
      if (tool.multi) {
        for (const f of valid) selectedFiles.push({ file: f, pages: null });
      } else {
        selectedFiles = [{ file: valid[0], pages: null }];
      }
      statusEl.textContent = '';
      renderSelectedFiles();

      // Inspect PDF page counts lazily
      if (!isImg) {
        for (const entry of selectedFiles) {
          if (entry.pages == null) {
            try {
              entry.pages = await getPdfPageCount(entry.file);
            } catch {
              entry.pages = null; // Might be password-protected (allowed for decrypt)
            }
          }
        }
        renderSelectedFiles();
      }
      if (ctx.onFilesUpdated) await ctx.onFilesUpdated(selectedFiles);
    }

    function showSinglePdfResult(result, extraNote = '') {
      revokeUrls();
      const blob = new Blob([result.bytes], { type: 'application/pdf' });
      const href = makeUrl(blob);
      const dlLink = el('a', { class: 'btn primary', href, download: result.name, text: `下载 ${result.name}` });
      const stats = [
        `输出体积：${formatBytes(result.bytes.length)}`,
        result.pageCount ? `共 ${result.pageCount} 页` : ''
      ];
      if (result.originalSize) {
        const diff = result.originalSize - result.bytes.length;
        const pct = Math.round((diff / result.originalSize) * 100);
        stats.push(diff > 0 ? `原 ${formatBytes(result.originalSize)} → 减少 ${pct}%` : `原 ${formatBytes(result.originalSize)}（已是紧凑结构）`);
      }
      if (extraNote) stats.push(extraNote);

      const card = el('div', { class: 'pdf-result-card stack' },
        el('div', { class: 'pdf-result-meta' },
          el('strong', { text: '处理完成' }),
          el('p', { text: stats.filter(Boolean).join(' · ') })
        ),
        el('div', { class: 'row' }, dlLink)
      );

      // Render first-page preview for non-encrypted output
      if (!extraNote.includes('加密')) {
        const previewWrap = el('div', { class: 'pdf-result-preview' });
        card.append(previewWrap);
        renderPageToCanvas(result.bytes, 1, 460)
          .then(({ canvas, pageCount }) => {
            canvas.className = 'pdf-preview-canvas';
            previewWrap.append(
              el('small', { text: `首页预览（共 ${pageCount} 页）` }),
              canvas
            );
          })
          .catch(() => {});
      }

      rightBody.replaceChildren(card);
    }

    function showMultiFileResult(items, zipName, isImages = false) {
      revokeUrls();
      const header = el('div', { class: 'pdf-result-card stack' });
      const totalBytes = items.reduce((s, it) => s + (it.blob ? it.blob.size : it.bytes.length), 0);
      header.append(
        el('div', { class: 'pdf-result-meta' },
          el('strong', { text: `共生成 ${items.length} 个文件` }),
          el('p', { text: `合计体积：${formatBytes(totalBytes)}` })
        )
      );

      if (items.length > 1 && typeof window.fflate !== 'undefined') {
        const zipKey = createKey({
          label: `打包下载 ${zipName}`,
          icon: 'zip',
          variant: 'primary',
          width: 220,
          height: 42
        }, async () => {
          const entries = {};
          for (const it of items) {
            entries[it.name] = it.bytes ? it.bytes : new Uint8Array(await it.blob.arrayBuffer());
          }
          const zipBlob = new Blob([window.fflate.zipSync(entries, { level: 0 })], { type: 'application/zip' });
          const a = el('a', { href: makeUrl(zipBlob), download: zipName });
          a.click();
        });
        header.append(el('div', { class: 'row' }, zipKey));
      }

      const listEl = el('div', { class: isImages ? 'pdf-img-grid' : 'pdf-out-list' });
      for (const it of items) {
        const blob = it.blob || new Blob([it.bytes], { type: 'application/pdf' });
        const href = makeUrl(blob);
        if (isImages) {
          listEl.append(
            el('div', { class: 'pdf-img-card' },
              el('img', { src: href, alt: it.name, loading: 'lazy' }),
              el('small', { text: `${it.name} · ${it.width}×${it.height} · ${formatBytes(blob.size)}` }),
              el('a', { class: 'btn', href, download: it.name, text: '下载图片' })
            )
          );
        } else {
          listEl.append(
            el('div', { class: 'pdf-file-row' },
              el('div', { class: 'pdf-file-info' },
                el('b', { text: it.name }),
                el('small', { text: `${formatBytes(blob.size)}${it.pageCount ? ' · ' + it.pageCount + ' 页' : ''}` })
              ),
              el('a', { class: 'btn', href, download: it.name, text: '下载' })
            )
          );
        }
      }
      rightBody.replaceChildren(header, listEl);
    }

    async function executeTool() {
      if (busy) return;
      try {
        if (tool.id !== 'txt2pdf' && !selectedFiles.length) {
          statusEl.textContent = tool.id === 'img2pdf' ? '请先选择至少一张图片。' : '请先选择 PDF 文件。';
          return;
        }
        if (tool.id === 'merge' && selectedFiles.length < 2) {
          statusEl.textContent = '合并 PDF 至少需要选择 2 个文件。';
          return;
        }
        setBusy(true, '正在本地处理，请稍候…');
        const files = selectedFiles.map(e => e.file);
        const onProgress = (cur, tot, msg) => { statusEl.textContent = msg || `正在处理 ${cur} / ${tot}…`; };

        if (tool.id === 'merge') {
          const res = await mergePdfs(files, ctx.getValues());
          showSinglePdfResult(res);
          statusEl.textContent = `已成功合并 ${files.length} 个文件（共 ${res.pageCount} 页）。`;
        } else if (tool.id === 'split') {
          const outs = await splitPdf(files[0], ctx.getValues());
          if (outs.length === 1) showSinglePdfResult(outs[0]);
          else showMultiFileResult(outs, '拆分结果.zip', false);
          statusEl.textContent = `已完成拆分，共生成 ${outs.length} 个 PDF 文件。`;
        } else if (tool.id === 'organize') {
          const res = await organizePdf(files[0], organizeItems);
          showSinglePdfResult(res);
          statusEl.textContent = `已导出整理后的 PDF（共 ${res.pageCount} 页）。`;
        } else if (tool.id === 'crop') {
          const res = await cropPdf(files[0], ctx.getValues());
          showSinglePdfResult(res);
          statusEl.textContent = '已完成页边距裁剪。';
        } else if (tool.id === 'nup') {
          const res = await nupPdf(files[0], ctx.getValues());
          showSinglePdfResult(res);
          statusEl.textContent = `已完成多页拼版，共生成 ${res.pageCount} 张版面。`;
        } else if (tool.id === 'fix-size') {
          const res = await fixPageSizePdf(files[0], ctx.getValues());
          showSinglePdfResult(res);
          statusEl.textContent = `已统一全部 ${res.pageCount} 页尺寸。`;
        } else if (tool.id === 'img2pdf') {
          const res = await imagesToPdf(files, ctx.getValues());
          showSinglePdfResult(res);
          statusEl.textContent = `已将 ${files.length} 张图片生成为 PDF。`;
        } else if (tool.id === 'pdf2img') {
          const imgs = await pdfToImages(files[0], { ...ctx.getValues(), onProgress });
          showMultiFileResult(imgs, 'PDF页面图片.zip', true);
          statusEl.textContent = `已导出 ${imgs.length} 张图片。`;
        } else if (tool.id === 'pdf2txt') {
          const res = await extractPdfText(files[0], { ...ctx.getValues(), onProgress });
          revokeUrls();
          const blob = new Blob([res.text], { type: 'text/plain;charset=utf-8' });
          const dl = el('a', { class: 'btn primary', href: makeUrl(blob), download: res.name, text: `下载 ${res.name}` });
          const copyKey = createKey({
            label: '复制全部文本',
            icon: 'copy',
            variant: 'subtle',
            width: 140,
            height: 43
          }, async () => {
            try {
              await navigator.clipboard.writeText(res.text);
              copyKey.update({ label: '已复制！' });
              setTimeout(() => copyKey.update({ label: '复制全部文本' }), 1800);
            } catch {
              statusEl.textContent = '浏览器限制自动复制，请在下方文本框中手动全选复制。';
            }
          });
          const outArea = el('textarea', { rows: 14, readonly: true });
          outArea.value = res.text;
          rightBody.replaceChildren(
            el('div', { class: 'row' }, dl, copyKey),
            outArea
          );
          statusEl.textContent = `已提取 ${res.pageCount} 页文本（共 ${res.text.length} 字符）。`;
        } else if (tool.id === 'txt2pdf') {
          const v = ctx.getValues();
          const res = await textToPdf(v.text, v);
          showSinglePdfResult(res);
          statusEl.textContent = `已生成 PDF（共 ${res.pageCount} 页）。`;
        } else if (tool.id === 'watermark') {
          const res = await addWatermarkPdf(files[0], { ...ctx.getValues(), imageFile: watermarkImageFile });
          showSinglePdfResult(res);
          statusEl.textContent = '水印已添加到文档。';
        } else if (tool.id === 'page-numbers') {
          const res = await addPageNumbersPdf(files[0], ctx.getValues());
          showSinglePdfResult(res);
          statusEl.textContent = `已为 ${res.pageCount} 页添加页码。`;
        } else if (tool.id === 'sign') {
          const v = ctx.getValues();
          if (!sigDirty) throw new Error('请先在下方手写签名区域绘制您的签名。');
          const pngBytes = await ctx.exportSignaturePng();
          const res = await signPdf(files[0], { ...v, pngBytes });
          showSinglePdfResult(res);
          statusEl.textContent = `已将签名盖章到第 ${v.pageNum} 页。`;
        } else if (tool.id === 'effect') {
          const res = await effectPdf(files[0], { ...ctx.getValues(), onProgress });
          showSinglePdfResult(res);
          statusEl.textContent = `已完成效果转换（共 ${res.pageCount} 页）。`;
        } else if (tool.id === 'compress') {
          const res = await compressPdf(files[0], { ...ctx.getValues(), onProgress });
          showSinglePdfResult(res);
          statusEl.textContent = '压缩完成！请查看右侧体积对比并下载。';
        } else if (tool.id === 'security') {
          const v = ctx.getValues();
          if (securityMode === 'metadata') {
            const res = await updatePdfMetadata(files[0], v.meta, { strip: v.strip });
            showSinglePdfResult(res);
            statusEl.textContent = v.strip ? '已清除全部文档元数据。' : '已更新 PDF 元数据。';
          } else {
            statusEl.textContent = '正在加载 QPDF WebAssembly 引擎并处理…';
            const res = await runQpdfAction(files[0], securityMode, v);
            showSinglePdfResult(res, securityMode === 'encrypt' ? 'AES-256 加密保护' : '');
            statusEl.textContent = securityMode === 'encrypt'
              ? 'AES-256 加密完成！打开文件时将需要输入密码。'
              : securityMode === 'decrypt'
                ? '密码已成功移除！'
                : 'PDF 结构已修复并完成线性化优化。';
          }
        }
      } catch (err) {
        statusEl.textContent = err?.message || String(err);
      } finally {
        setBusy(false);
      }
    }
  }

  function buildToolOptions(tool, host, rightBody, statusEl) {
    if (tool.id === 'merge') {
      const rev = el('input', { type: 'checkbox' });
      host.append(el('label', { class: 'row' }, rev, el('span', { text: '倒序合并文件列表' })));
      return {
        actionLabel: '合并 PDF',
        getValues: () => ({ reverse: rev.checked })
      };
    }

    if (tool.id === 'split') {
      const modeSel = el('select', {},
        el('option', { value: 'range', text: '提取指定页码范围' }),
        el('option', { value: 'every', text: '按固定页数平均拆分' }),
        el('option', { value: 'each', text: '每一页拆分为单独 PDF' })
      );
      const rangeIn = el('input', { type: 'text', placeholder: '例如：1-3, 5, 8-10（留空则全部）' });
      const everyIn = el('input', { type: 'number', min: 1, value: 2 });
      const rangeRow = el('label', { class: 'stack-sm' }, el('span', { text: '页码范围' }), rangeIn);
      const everyRow = el('label', { class: 'row', hidden: true }, el('span', { text: '每份包含页数' }), everyIn);
      modeSel.onchange = () => {
        rangeRow.hidden = modeSel.value !== 'range';
        everyRow.hidden = modeSel.value !== 'every';
      };
      host.append(el('label', { class: 'stack-sm' }, el('span', { text: '拆分方式' }), modeSel), rangeRow, everyRow);
      return {
        actionLabel: '开始拆分',
        getValues: () => ({ mode: modeSel.value, range: rangeIn.value, every: everyIn.value })
      };
    }

    if (tool.id === 'organize') {
      let initialSnapshot = [];
      const renderGrid = () => {
        const toolbar = el('div', { class: 'row pdf-org-toolbar' },
          createKey({ label: '全部右转 90°', icon: 'rotR', variant: 'subtle', width: 132, height: 36 }, () => {
            organizeItems.forEach(it => { it.rotation = (it.rotation + 90) % 360; });
            renderGrid();
          }),
          createKey({ label: '反转页序', icon: 'shuffle', variant: 'subtle', width: 108, height: 36 }, () => {
            organizeItems.reverse();
            renderGrid();
          }),
          createKey({ label: '加空白页', icon: 'plus', variant: 'subtle', width: 106, height: 36 }, () => {
            organizeItems.push({ blank: true, rotation: 0, label: '空白页' });
            renderGrid();
          }),
          createKey({ label: '恢复初始', icon: 'reset', variant: 'subtle', width: 102, height: 36 }, () => {
            organizeItems = initialSnapshot.map(it => ({ ...it }));
            renderGrid();
          })
        );

        const grid = el('div', { class: 'pdf-thumb-grid' });
        organizeItems.forEach((item, idx) => {
          const visual = item.blank
            ? el('div', { class: 'pdf-thumb-blank', text: '空白页 (A4)' })
            : el('img', {
                src: item.dataUrl,
                alt: `第 ${item.pageNum} 页`,
                style: { transform: `rotate(${item.rotation}deg)` }
              });
          const bar = el('div', { class: 'pdf-thumb-actions' },
            createKey({ icon: 'rotL', variant: 'mini', width: 28, height: 28, ariaLabel: `第 ${idx + 1} 页左转` }, () => {
              item.rotation = (item.rotation + 270) % 360;
              renderGrid();
            }),
            createKey({ icon: 'rotR', variant: 'mini', width: 28, height: 28, ariaLabel: `第 ${idx + 1} 页右转` }, () => {
              item.rotation = (item.rotation + 90) % 360;
              renderGrid();
            }),
            createKey({ icon: 'left', variant: 'mini', width: 28, height: 28, disabled: idx === 0, ariaLabel: '前移页面' }, () => {
              if (idx > 0) {
                [organizeItems[idx - 1], organizeItems[idx]] = [organizeItems[idx], organizeItems[idx - 1]];
                renderGrid();
              }
            }),
            createKey({ icon: 'right', variant: 'mini', width: 28, height: 28, disabled: idx === organizeItems.length - 1, ariaLabel: '后移页面' }, () => {
              if (idx < organizeItems.length - 1) {
                [organizeItems[idx + 1], organizeItems[idx]] = [organizeItems[idx], organizeItems[idx + 1]];
                renderGrid();
              }
            }),
            createKey({ icon: 'copy', variant: 'mini', width: 28, height: 28, ariaLabel: '复制此页' }, () => {
              organizeItems.splice(idx + 1, 0, { ...item });
              renderGrid();
            }),
            createKey({ icon: 'trash', variant: 'mini', width: 28, height: 28, ariaLabel: '删除此页' }, () => {
              if (organizeItems.length > 1) {
                organizeItems.splice(idx, 1);
                renderGrid();
              }
            })
          );
          grid.append(
            el('div', { class: 'pdf-thumb-card' },
              el('div', { class: 'pdf-thumb-stage' }, visual),
              el('small', { text: `#${idx + 1}${item.blank ? ' 空白页' : `（原 P${item.pageNum}）`}${item.rotation ? ` · ${item.rotation}°` : ''}` }),
              bar
            )
          );
        });
        rightBody.replaceChildren(toolbar, grid);
      };

      host.append(el('small', { text: '上传 PDF 后，右侧会加载全部页面缩略图，可直接逐页旋转、调序、复制、删除或插入空白页，最后点击下方按钮导出。' }));
      return {
        actionLabel: '导出整理后的 PDF',
        onFilesUpdated: async entries => {
          if (!entries.length) {
            organizeItems = [];
            rightBody.replaceChildren(el('div', { class: 'pdf-placeholder', text: '请选择 PDF 以加载页面缩略图。' }));
            return;
          }
          statusEl.textContent = '正在渲染页面缩略图…';
          try {
            const thumbs = await renderAllThumbnails(entries[0].file, 160, (_, cur, tot) => {
              statusEl.textContent = `正在加载缩略图 ${cur} / ${tot}…`;
            });
            organizeItems = thumbs.map(t => ({ sourceIndex: t.index, pageNum: t.pageNum, dataUrl: t.dataUrl, rotation: 0 }));
            initialSnapshot = organizeItems.map(it => ({ ...it }));
            renderGrid();
            statusEl.textContent = `已加载 ${thumbs.length} 页，可在右侧自由调整后导出。`;
          } catch (e) {
            statusEl.textContent = e?.message || '无法加载页面缩略图。';
          }
        }
      };
    }

    if (tool.id === 'crop') {
      const top = el('input', { type: 'number', min: 0, value: 10 });
      const right = el('input', { type: 'number', min: 0, value: 10 });
      const bottom = el('input', { type: 'number', min: 0, value: 10 });
      const left = el('input', { type: 'number', min: 0, value: 10 });
      const unit = el('select', {}, el('option', { value: 'mm', text: '毫米 (mm)' }), el('option', { value: 'pt', text: '磅 (pt)' }));
      const range = el('input', { type: 'text', placeholder: '留空裁剪全部页面，例如 1-5' });
      host.append(
        el('div', { class: 'pdf-grid-2' },
          el('label', { class: 'stack-sm' }, el('span', { text: '上边距' }), top),
          el('label', { class: 'stack-sm' }, el('span', { text: '下边距' }), bottom),
          el('label', { class: 'stack-sm' }, el('span', { text: '左边距' }), left),
          el('label', { class: 'stack-sm' }, el('span', { text: '右边距' }), right)
        ),
        el('label', { class: 'row' }, el('span', { text: '单位' }), unit),
        el('label', { class: 'stack-sm' }, el('span', { text: '应用页码范围' }), range)
      );
      return {
        actionLabel: '裁剪 PDF',
        getValues: () => ({ top: top.value, right: right.value, bottom: bottom.value, left: left.value, unit: unit.value, range: range.value })
      };
    }

    if (tool.id === 'nup') {
      const per = el('select', {},
        el('option', { value: '2', text: '2 合 1（双页并排）' }),
        el('option', { value: '4', text: '4 合 1（2×2 网格）' }),
        el('option', { value: '6', text: '6 合 1（3×2 网格）' }),
        el('option', { value: '9', text: '9 合 1（3×3 网格）' })
      );
      const size = el('select', {},
        el('option', { value: 'A4', text: 'A4 纸张' }),
        el('option', { value: 'A3', text: 'A3 纸张' }),
        el('option', { value: 'Letter', text: 'Letter 信纸' })
      );
      const orient = el('select', {},
        el('option', { value: 'auto', text: '自动推荐方向' }),
        el('option', { value: 'landscape', text: '横向' }),
        el('option', { value: 'portrait', text: '纵向' })
      );
      const border = el('input', { type: 'checkbox', checked: true });
      host.append(
        el('label', { class: 'stack-sm' }, el('span', { text: '每张纸排布页数' }), per),
        el('label', { class: 'stack-sm' }, el('span', { text: '输出纸张尺寸' }), size),
        el('label', { class: 'stack-sm' }, el('span', { text: '纸张方向' }), orient),
        el('label', { class: 'row' }, border, el('span', { text: '为每页添加细边框线' }))
      );
      return {
        actionLabel: '生成拼版 PDF',
        getValues: () => ({ perSheet: Number(per.value), sheetSize: size.value, orientation: orient.value, border: border.checked })
      };
    }

    if (tool.id === 'fix-size') {
      const size = el('select', {},
        el('option', { value: 'A4', text: 'A4 (210×297 mm)' }),
        el('option', { value: 'A3', text: 'A3 (297×420 mm)' }),
        el('option', { value: 'A5', text: 'A5 (148×210 mm)' }),
        el('option', { value: 'Letter', text: 'Letter (美国信纸)' })
      );
      const orient = el('select', {},
        el('option', { value: 'portrait', text: '纵向' }),
        el('option', { value: 'landscape', text: '横向' })
      );
      const fit = el('select', {},
        el('option', { value: 'contain', text: '完整缩放居中（不裁切内容）' }),
        el('option', { value: 'cover', text: '铺满页面（可能裁切边缘）' })
      );
      host.append(
        el('label', { class: 'stack-sm' }, el('span', { text: '目标纸张' }), size),
        el('label', { class: 'stack-sm' }, el('span', { text: '方向' }), orient),
        el('label', { class: 'stack-sm' }, el('span', { text: '适配模式' }), fit)
      );
      return {
        actionLabel: '统一页面尺寸',
        getValues: () => ({ size: size.value, orientation: orient.value, fitMode: fit.value })
      };
    }

    if (tool.id === 'img2pdf') {
      const pageSize = el('select', {},
        el('option', { value: 'A4', text: 'A4 竖版' }),
        el('option', { value: 'A4-L', text: 'A4 横版' }),
        el('option', { value: 'fit', text: '按每张图片原尺寸自适应' }),
        el('option', { value: 'Letter', text: 'Letter 纸张' })
      );
      const margin = el('input', { type: 'number', min: 0, max: 120, value: 18 });
      host.append(
        el('label', { class: 'stack-sm' }, el('span', { text: '页面尺寸' }), pageSize),
        el('label', { class: 'row' }, el('span', { text: '页边距 (pt)' }), margin)
      );
      return {
        actionLabel: '生成 PDF',
        getValues: () => ({ pageSize: pageSize.value, margin: margin.value })
      };
    }

    if (tool.id === 'pdf2img') {
      const fmt = el('select', {},
        el('option', { value: 'jpeg', text: 'JPG（体积小，推荐）' }),
        el('option', { value: 'png', text: 'PNG（无损清晰）' }),
        el('option', { value: 'webp', text: 'WebP（高压缩率）' })
      );
      const scale = el('select', {},
        el('option', { value: '1.5', text: '标准清晰 (1.5× / ~108 DPI)' }),
        el('option', { value: '2', selected: true, text: '高清打印 (2× / ~144 DPI)' }),
        el('option', { value: '3', text: '超清大图 (3× / ~216 DPI)' })
      );
      const quality = el('input', { type: 'range', min: 50, max: 100, value: 90 });
      const qOut = el('output', { text: '90%' });
      quality.oninput = () => { qOut.textContent = quality.value + '%'; };
      const range = el('input', { type: 'text', placeholder: '留空导出全部页，如 1-3, 5' });
      host.append(
        el('label', { class: 'stack-sm' }, el('span', { text: '图片格式' }), fmt),
        el('label', { class: 'stack-sm' }, el('span', { text: '清晰度倍率' }), scale),
        el('label', { class: 'stack-sm' }, el('span', { text: '图片质量' }), el('div', { class: 'row' }, quality, qOut)),
        el('label', { class: 'stack-sm' }, el('span', { text: '导出页码范围' }), range)
      );
      return {
        actionLabel: '导出图片',
        getValues: () => ({ format: fmt.value, scale: Number(scale.value), quality: Number(quality.value) / 100, range: range.value })
      };
    }

    if (tool.id === 'pdf2txt') {
      const fmt = el('select', {},
        el('option', { value: 'txt', text: '纯文本 (.txt)' }),
        el('option', { value: 'md', text: 'Markdown (.md)' })
      );
      const range = el('input', { type: 'text', placeholder: '留空提取全部页，如 1-5' });
      host.append(
        el('label', { class: 'stack-sm' }, el('span', { text: '输出格式' }), fmt),
        el('label', { class: 'stack-sm' }, el('span', { text: '页码范围' }), range)
      );
      return {
        actionLabel: '提取文本',
        getValues: () => ({ format: fmt.value, range: range.value })
      };
    }

    if (tool.id === 'txt2pdf') {
      const title = el('input', { type: 'text', placeholder: '文档标题（可选）' });
      const body = el('textarea', { rows: 10, placeholder: '在此粘贴或输入中文/英文文本内容，支持自动换行与多页排版…' });
      const size = el('select', {},
        el('option', { value: 'A4', text: 'A4' }),
        el('option', { value: 'A5', text: 'A5' }),
        el('option', { value: 'Letter', text: 'Letter' })
      );
      const fs = el('input', { type: 'number', min: 10, max: 28, value: 15 });
      host.append(
        el('label', { class: 'stack-sm' }, el('span', { text: '标题' }), title),
        el('label', { class: 'stack-sm' }, el('span', { text: '正文内容' }), body),
        el('div', { class: 'row' },
          el('label', { class: 'row' }, el('span', { text: '纸张' }), size),
          el('label', { class: 'row' }, el('span', { text: '字号' }), fs)
        )
      );
      return {
        actionLabel: '生成 PDF',
        getValues: () => ({ title: title.value, text: body.value, pageSize: size.value, fontSize: fs.value })
      };
    }

    if (tool.id === 'watermark') {
      const type = el('select', {},
        el('option', { value: 'text', text: '文字水印（支持中文）' }),
        el('option', { value: 'image', text: '图片水印（PNG/JPG）' })
      );
      const text = el('input', { type: 'text', value: '内部资料 · 仅供参考', placeholder: '输入水印文字' });
      const imgIn = el('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp' });
      imgIn.onchange = () => { watermarkImageFile = imgIn.files?.[0] || null; };
      const layout = el('select', {},
        el('option', { value: 'tile', text: '全页斜向平铺（防盗用）' }),
        el('option', { value: 'single', text: '单水印居中' })
      );
      const fontSize = el('input', { type: 'number', min: 12, max: 96, value: 32 });
      const imgWidth = el('input', { type: 'number', min: 40, max: 450, value: 180 });
      const angle = el('input', { type: 'number', min: -180, max: 180, value: -35 });
      const opacity = el('input', { type: 'range', min: 8, max: 90, value: 24 });
      const opOut = el('output', { text: '24%' });
      opacity.oninput = () => { opOut.textContent = opacity.value + '%'; };
      const range = el('input', { type: 'text', placeholder: '留空覆盖全部页面' });

      let wmColor = '#176550';
      const palette = ['#176550', '#b84a2f', '#1d4ed8', '#334155', '#9333ea'];
      const swatchRow = el('div', { class: 'row' });
      const swKeys = palette.map(hex => {
        const k = createKey({ variant: 'swatch', accent: hex, active: hex === wmColor, width: 32, height: 32, ariaLabel: '水印颜色 ' + hex }, () => {
          wmColor = hex;
          swKeys.forEach((sk, i) => sk.update({ active: palette[i] === wmColor }));
        });
        swatchRow.append(k);
        return k;
      });

      const textGroup = el('div', { class: 'stack-sm' },
        el('label', { class: 'stack-sm' }, el('span', { text: '水印文字' }), text),
        el('div', { class: 'row' }, el('label', { class: 'row' }, el('span', { text: '字号' }), fontSize)),
        el('div', { class: 'stack-sm' }, el('small', { text: '文字颜色' }), swatchRow)
      );
      const imgGroup = el('div', { class: 'stack-sm', hidden: true },
        el('label', { class: 'stack-sm' }, el('span', { text: '选择水印图片' }), imgIn),
        el('label', { class: 'row' }, el('span', { text: '图片宽度 (pt)' }), imgWidth)
      );
      type.onchange = () => {
        textGroup.hidden = type.value !== 'text';
        imgGroup.hidden = type.value !== 'image';
      };

      host.append(
        el('label', { class: 'stack-sm' }, el('span', { text: '水印类型' }), type),
        textGroup,
        imgGroup,
        el('label', { class: 'stack-sm' }, el('span', { text: '排布方式' }), layout),
        el('div', { class: 'row' }, el('label', { class: 'row' }, el('span', { text: '旋转角度 (°)' }), angle)),
        el('label', { class: 'stack-sm' }, el('span', { text: '透明度' }), el('div', { class: 'row' }, opacity, opOut)),
        el('label', { class: 'stack-sm' }, el('span', { text: '应用页码范围' }), range)
      );
      return {
        actionLabel: '添加水印',
        getValues: () => ({
          type: type.value,
          text: text.value,
          layout: layout.value,
          fontSize: Number(fontSize.value),
          imageWidth: Number(imgWidth.value),
          angle: Number(angle.value),
          opacity: Number(opacity.value) / 100,
          color: wmColor,
          range: range.value
        })
      };
    }

    if (tool.id === 'page-numbers') {
      const pos = el('select', {},
        el('option', { value: 'bottom-center', text: '底部居中（推荐）' }),
        el('option', { value: 'bottom-right', text: '底部右侧' }),
        el('option', { value: 'bottom-left', text: '底部左侧' }),
        el('option', { value: 'top-center', text: '顶部居中' }),
        el('option', { value: 'top-right', text: '顶部右侧' }),
        el('option', { value: 'top-left', text: '顶部左侧' })
      );
      const fmt = el('select', {},
        el('option', { value: 'zh-total', text: '第 1 页 / 共 N 页' }),
        el('option', { value: 'zh-simple', text: '第 1 页' }),
        el('option', { value: 'slash', text: '1 / N' }),
        el('option', { value: 'simple', text: '1, 2, 3…' })
      );
      const startNum = el('input', { type: 'number', min: 1, value: 1 });
      const fontSize = el('input', { type: 'number', min: 8, max: 28, value: 12 });
      const margin = el('input', { type: 'number', min: 8, max: 80, value: 22 });
      host.append(
        el('label', { class: 'stack-sm' }, el('span', { text: '页码位置' }), pos),
        el('label', { class: 'stack-sm' }, el('span', { text: '页码格式' }), fmt),
        el('div', { class: 'row' },
          el('label', { class: 'row' }, el('span', { text: '起始页码' }), startNum),
          el('label', { class: 'row' }, el('span', { text: '字号' }), fontSize),
          el('label', { class: 'row' }, el('span', { text: '边距' }), margin)
        )
      );
      return {
        actionLabel: '添加页码',
        getValues: () => ({
          position: pos.value,
          format: fmt.value,
          startNum: startNum.value,
          fontSize: fontSize.value,
          margin: margin.value
        })
      };
    }

    if (tool.id === 'sign') {
      const pad = el('canvas', { class: 'pdf-sig-pad', width: 520, height: 180 });
      const pctx = pad.getContext('2d');
      pctx.lineCap = 'round';
      pctx.lineJoin = 'round';
      let drawing = false;

      const pt = e => {
        const rect = pad.getBoundingClientRect();
        return {
          x: ((e.clientX - rect.left) / rect.width) * pad.width,
          y: ((e.clientY - rect.top) / rect.height) * pad.height
        };
      };

      const pageIn = el('input', { type: 'number', min: 1, value: 1 });
      const xRange = el('input', { type: 'range', min: 12, max: 88, value: 74 });
      const yRange = el('input', { type: 'range', min: 10, max: 92, value: 84 });
      const wRange = el('input', { type: 'range', min: 12, max: 55, value: 26 });

      const previewCanvas = el('canvas', { class: 'pdf-preview-canvas' });
      const drawOverlayPreview = () => {
        if (!sigPreviewBg) return;
        previewCanvas.width = sigPreviewBg.width;
        previewCanvas.height = sigPreviewBg.height;
        const c = previewCanvas.getContext('2d');
        c.drawImage(sigPreviewBg, 0, 0);
        if (sigDirty) {
          const dw = previewCanvas.width * (Number(wRange.value) / 100);
          const dh = (pad.height / pad.width) * dw;
          const x = previewCanvas.width * (Number(xRange.value) / 100) - dw / 2;
          const y = previewCanvas.height * (Number(yRange.value) / 100) - dh / 2;
          c.drawImage(pad, x, y, dw, dh);
          c.strokeStyle = '#176550';
          c.setLineDash([4, 3]);
          c.lineWidth = 1.5;
          c.strokeRect(x, y, dw, dh);
          c.setLineDash([]);
        }
      };

      pad.addEventListener('pointerdown', e => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        e.preventDefault();
        drawing = true;
        try { pad.setPointerCapture(e.pointerId); } catch {}
        const p = pt(e);
        pctx.strokeStyle = sigColor;
        pctx.lineWidth = 4.2;
        pctx.beginPath();
        pctx.moveTo(p.x, p.y);
        sigDirty = true;
      });
      pad.addEventListener('pointermove', e => {
        if (!drawing) return;
        e.preventDefault();
        const p = pt(e);
        pctx.lineTo(p.x, p.y);
        pctx.stroke();
      });
      const finishStroke = () => {
        if (!drawing) return;
        drawing = false;
        drawOverlayPreview();
      };
      pad.addEventListener('pointerup', finishStroke);
      pad.addEventListener('pointercancel', finishStroke);

      const colors = ['#142923', '#1d4ed8', '#b83227'];
      const colorRow = el('div', { class: 'row' });
      const swKeys = colors.map(hex => {
        const k = createKey({ variant: 'swatch', accent: hex, active: hex === sigColor, width: 30, height: 30, ariaLabel: '笔迹颜色 ' + hex }, () => {
          sigColor = hex;
          swKeys.forEach((sk, i) => sk.update({ active: colors[i] === sigColor }));
        });
        colorRow.append(k);
        return k;
      });
      colorRow.append(createKey({ label: '清空重签', icon: 'trash', variant: 'subtle', width: 108, height: 32 }, () => {
        pctx.clearRect(0, 0, pad.width, pad.height);
        sigDirty = false;
        drawOverlayPreview();
      }));

      const loadSigPreview = async () => {
        if (!selectedFiles.length) return;
        try {
          const p = Math.max(1, Math.min(sigPageTotal, parseInt(pageIn.value, 10) || 1));
          const { canvas, pageCount } = await renderPageToCanvas(selectedFiles[0].file, p, 460);
          sigPageTotal = pageCount;
          pageIn.max = String(pageCount);
          sigPreviewBg = canvas;
          drawOverlayPreview();
          rightBody.replaceChildren(el('small', { text: `第 ${p} / ${pageCount} 页实时盖章定位预览` }), previewCanvas);
        } catch {}
      };
      pageIn.onchange = loadSigPreview;
      xRange.oninput = drawOverlayPreview;
      yRange.oninput = drawOverlayPreview;
      wRange.oninput = drawOverlayPreview;

      host.append(
        el('div', { class: 'stack-sm' }, el('small', { text: '在下方空白处手写签名（支持鼠标与触屏）' }), pad, colorRow),
        el('label', { class: 'row' }, el('span', { text: '盖章页码' }), pageIn),
        el('label', { class: 'stack-sm' }, el('span', { text: '水平位置 (左 → 右)' }), xRange),
        el('label', { class: 'stack-sm' }, el('span', { text: '垂直位置 (上 → 下)' }), yRange),
        el('label', { class: 'stack-sm' }, el('span', { text: '签名大小' }), wRange)
      );
      return {
        actionLabel: '将签名写入 PDF',
        onFilesUpdated: loadSigPreview,
        getValues: () => ({
          pageNum: parseInt(pageIn.value, 10) || 1,
          xRatio: Number(xRange.value) / 100,
          yRatio: Number(yRange.value) / 100,
          widthRatio: Number(wRange.value) / 100
        }),
        exportSignaturePng: async () => {
          const blob = await new Promise(res => pad.toBlob(res, 'image/png'));
          return new Uint8Array(await blob.arrayBuffer());
        }
      };
    }

    if (tool.id === 'effect') {
      const eff = el('select', {},
        el('option', { value: 'grayscale', text: '省墨灰度（黑白打印推荐）' }),
        el('option', { value: 'invert', text: '夜间反色（深底白字阅读）' }),
        el('option', { value: 'scan', text: '扫描文档增强（高对比去灰底）' })
      );
      const scale = el('select', {},
        el('option', { value: '1.5', text: '标准清晰 (1.5×)' }),
        el('option', { value: '2', text: '高清效果 (2×)' })
      );
      host.append(
        el('label', { class: 'stack-sm' }, el('span', { text: '视觉效果' }), eff),
        el('label', { class: 'stack-sm' }, el('span', { text: '渲染清晰度' }), scale)
      );
      return {
        actionLabel: '应用视觉效果',
        getValues: () => ({ effect: eff.value, scale: Number(scale.value) })
      };
    }

    if (tool.id === 'compress') {
      const mode = el('select', {},
        el('option', { value: 'lossless', text: '无损结构优化 (QPDF 对象流压缩，保留文字可选)' }),
        el('option', { value: 'balanced', selected: true, text: '均衡压缩（推荐，144 DPI 智能重采样）' }),
        el('option', { value: 'strong', text: '强力极限压缩（96 DPI，适合扫描件大幅瘦身）' }),
        el('option', { value: 'custom', text: '自定义 DPI 与画质' })
      );
      const dpi = el('input', { type: 'number', min: 72, max: 240, value: 130 });
      const qual = el('input', { type: 'range', min: 30, max: 92, value: 68 });
      const qOut = el('output', { text: '68%' });
      qual.oninput = () => { qOut.textContent = qual.value + '%'; };
      const customBox = el('div', { class: 'stack-sm', hidden: true },
        el('label', { class: 'row' }, el('span', { text: '目标分辨率 (DPI)' }), dpi),
        el('label', { class: 'stack-sm' }, el('span', { text: 'JPEG 压缩画质' }), el('div', { class: 'row' }, qual, qOut))
      );
      mode.onchange = () => { customBox.hidden = mode.value !== 'custom'; };
      host.append(
        el('label', { class: 'stack-sm' }, el('span', { text: '压缩策略' }), mode),
        customBox
      );
      return {
        actionLabel: '开始压缩 PDF',
        getValues: () => ({ mode: mode.value, dpi: Number(dpi.value), quality: Number(qual.value) / 100 })
      };
    }

    if (tool.id === 'security') {
      securityMode = 'encrypt';
      const modes = [
        { id: 'encrypt', label: 'AES-256 加密' },
        { id: 'decrypt', label: '解除密码' },
        { id: 'metadata', label: '编辑元数据' },
        { id: 'linearize', label: '修复优化' }
      ];
      const chipRow = el('div', { class: 'row' });
      const userPw = el('input', { type: 'password', placeholder: '设置或输入打开密码' });
      const ownerPw = el('input', { type: 'password', placeholder: '权限密码（留空则同打开密码）' });
      const encBox = el('div', { class: 'stack-sm' },
        el('label', { class: 'stack-sm' }, el('span', { text: '打开密码' }), userPw),
        el('label', { class: 'stack-sm' }, el('span', { text: '权限密码（可选）' }), ownerPw)
      );
      const decPw = el('input', { type: 'password', placeholder: '输入原 PDF 的打开密码（若仅移除限制可留空）' });
      const decBox = el('div', { class: 'stack-sm', hidden: true },
        el('label', { class: 'stack-sm' }, el('span', { text: '原文件密码' }), decPw)
      );
      const mTitle = el('input', { type: 'text', placeholder: '标题 (Title)' });
      const mAuthor = el('input', { type: 'text', placeholder: '作者 (Author)' });
      const mSubject = el('input', { type: 'text', placeholder: '主题 (Subject)' });
      const mKeywords = el('input', { type: 'text', placeholder: '关键词，逗号分隔' });
      const mStrip = el('input', { type: 'checkbox' });
      const metaBox = el('div', { class: 'stack-sm', hidden: true },
        el('label', { class: 'stack-sm' }, el('span', { text: '文档标题' }), mTitle),
        el('label', { class: 'stack-sm' }, el('span', { text: '作者' }), mAuthor),
        el('label', { class: 'stack-sm' }, el('span', { text: '主题' }), mSubject),
        el('label', { class: 'stack-sm' }, el('span', { text: '关键词' }), mKeywords),
        el('label', { class: 'row' }, mStrip, el('span', { text: '一键清空所有元数据（隐私脱敏）' }))
      );
      const linBox = el('small', { hidden: true, text: '使用 QPDF 重建交叉引用表并线性化优化，修复部分异常 PDF 并加快网络首屏加载。' });

      const syncSecBoxes = () => {
        encBox.hidden = securityMode !== 'encrypt';
        decBox.hidden = securityMode !== 'decrypt';
        metaBox.hidden = securityMode !== 'metadata';
        linBox.hidden = securityMode !== 'linearize';
      };

      const secKeys = modes.map(m => {
        const k = createKey({ label: m.label, variant: 'chip', active: m.id === securityMode, height: 34, className: 'pdf-sec-chip' }, async () => {
          securityMode = m.id;
          secKeys.forEach((sk, i) => sk.update({ active: modes[i].id === securityMode }));
          syncSecBoxes();
          if (securityMode === 'metadata' && selectedFiles.length) await loadMeta();
        });
        chipRow.append(k);
        return k;
      });

      const loadMeta = async () => {
        if (!selectedFiles.length) return;
        try {
          const info = await readPdfMetadata(selectedFiles[0].file);
          mTitle.value = info.title;
          mAuthor.value = info.author;
          mSubject.value = info.subject;
          mKeywords.value = info.keywords;
        } catch {}
      };

      host.append(chipRow, encBox, decBox, metaBox, linBox);
      return {
        actionLabel: '执行安全与元数据操作',
        onFilesUpdated: async () => { if (securityMode === 'metadata') await loadMeta(); },
        getValues: () => ({
          userPassword: securityMode === 'decrypt' ? decPw.value : userPw.value,
          ownerPassword: ownerPw.value,
          strip: mStrip.checked,
          meta: { title: mTitle.value, author: mAuthor.value, subject: mSubject.value, keywords: mKeywords.value }
        })
      };
    }

    return { actionLabel: '开始处理', getValues: () => ({}) };
  }

  return {
    openTool,
    openLauncher,
    repaint() {
      container.querySelectorAll('canvas.tk-key').forEach(k => k.repaint && k.repaint());
    }
  };
}
