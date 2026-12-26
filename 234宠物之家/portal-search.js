(() => {
  const dialog = document.getElementById('portal-search');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  const trigger = document.getElementById('open-search');
  const query = document.getElementById('portal-query');
  const status = document.getElementById('search-status');
  const results = document.getElementById('search-results');
  const retry = document.getElementById('retry-search');
  const catalog = new Map();
  const root = new URL('./', location.href);
  const normalize = value => value.normalize('NFKC').toLowerCase().trim();
  const compact = value => value.replace(/[\s’'·-]+/g, '');

  function add(href, title, group, details) {
    if (!title || !href) return;
    const url = new URL(href, root);
    if (url.origin !== root.origin || !url.pathname.startsWith(root.pathname)) return;
    const key = new URL(url);
    key.searchParams.delete('v');
    const entry = catalog.get(key.href) || {href: url.href, title, group, search: normalize(title)};
    entry.search += ' ' + normalize(group + ' ' + details);
    entry.compact = compact(entry.search);
    catalog.set(key.href, entry);
  }

  for (const link of document.querySelectorAll('[data-destination]')) {
    add(link.href, link.dataset.destination, link.dataset.group, link.dataset.keywords || '');
  }
  add('./toolbox/pomodoro/', '学习番茄钟', '百宝箱', '倒计时 专注 休息 自习 计时器 白噪音 混音 雨声 篝火 图书馆 咖啡馆 Moodist 环境音');
  add('./toolbox/tv/', '在线电视', '百宝箱', 'CCTV 央视 卫视 直播 电视 节目单 央视频 遥控');
  add('./toolbox/tools/', '小工具', '百宝箱', 'PDF BentoPDF 合并 拆分 压缩 水印 加密 图片处理 随机');
  add('./toolbox/tools/#pdf', 'PDF 工具箱（BentoPDF）', '小工具', 'BentoPDF PDF 合并 拆分 提取 旋转 整理 裁剪 拼版 压缩 水印 页码 签名 加密 解密 元数据 转图片 图片转PDF 提取文本');
  ['图片压缩','图片格式转换','批量调整图片尺寸','随机抽签','随机点名'].forEach((name,i) =>
    add('./toolbox/tools/#'+['compress','convert','resize','draw','name'][i],name,'小工具',i<3?'JPG PNG WebP':'名单'));
  add('./astro/', '星空观测站', '学习空间', '天文实验室 太阳系 八大行星 星空 月相 日出 日落 日食 月食 星图');
  add('./toolbox/lab/', '趣味实验室', '百宝箱', '创意工坊');
  [['bead','拼豆图纸','像素画 字符画 色卡'],['gif','动态表情包','GIF 动图'],['led','手持弹幕','LED 应援'],
   ['fire','烟花秀','祝福链接'],['cloud','文字云','词频 词云'],['pano','全景照片','360 VR'],
   ['sheet','练字字帖','拼音 田字格 描红'],['id','证件照排版','一寸 二寸'],['join','长图拼接','截图'],
   ['meter','口袋测量仪','手机尺子 水平仪 指南针'],['privacy','照片隐私检查','EXIF GPS'],['capsule','时光胶囊','未来 信件']]
   .forEach(([id,name,tags],i)=>add('./toolbox/lab/?tool='+id,name,i<6?'趣味实验室':'小工具',tags));
  const shortcuts = [...catalog.values()].filter(entry =>
    ['智能解题', '学科实验室', '游戏大厅', '小说阅读', '小院论坛', '好友小院'].includes(entry.title)
  );

  const directories = [
    {
      path: './study.html?v=portal2', selector: '.lab-card, .language, .resource-entry', group: '学习空间',
      title: 'h3, strong', description: 'p, small'
    },
    {
      path: './games.html?v=evolve1', selector: 'a.game-tile', group: '游戏大厅',
      title: 'h3', description: 'p'
    },
    {
      path: './toolbox/training/', selector: 'a.exercise', group: '前额叶训练',
      title: 'h2', description: 'p'
    }
  ];
  const loaded = new Set();
  let loading = false;

  async function readDirectory(directory) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch(directory.path, {signal: controller.signal});
      if (!response.ok) throw new Error('Directory unavailable');
      // Template content stays inert. Searching the catalog never downloads game covers or runs page scripts.
      const template = document.createElement('template');
      template.innerHTML = await response.text();
      const cards = template.content.querySelectorAll(directory.selector);
      if (!cards.length) throw new Error('Empty directory');
      for (const card of cards) {
        const title = card.querySelector(directory.title)?.textContent.trim();
        const description = card.querySelector(directory.description)?.textContent || '';
        const keywords = [description, card.dataset.keywords, card.dataset.alias, card.dataset.category, card.dataset.collection].filter(Boolean).join(' ');
        add(new URL(card.getAttribute('href'), response.url).href, title, directory.group, keywords);
      }
      loaded.add(directory);
      if (dialog.open) render();
    } finally {
      clearTimeout(timer);
    }
  }

  function rank(entry, phrase) {
    const title = normalize(entry.title);
    if (title === phrase) return 0;
    if (title.startsWith(phrase)) return 1;
    return title.includes(phrase) ? 2 : 3;
  }

  function render() {
    const phrase = normalize(query.value);
    const terms = phrase.split(/\s+/).filter(Boolean);
    const matches = phrase ? [...catalog.values()]
      .filter(entry => terms.every(term => entry.search.includes(term) || (compact(term) && entry.compact.includes(compact(term)))))
      .sort((a, b) => rank(a, phrase) - rank(b, phrase)) : shortcuts;
    const focusHref = results.contains(document.activeElement) ? document.activeElement.href : '';
    const rows = matches.map(entry => {
      const row = document.createElement('li');
      const link = document.createElement('a');
      const title = document.createElement('strong');
      const group = document.createElement('small');
      link.href = entry.href;
      title.textContent = entry.title;
      group.textContent = entry.group;
      link.append(title, group);
      row.append(link);
      return row;
    });
    results.replaceChildren(...rows);
    if (focusHref) {
      const previous = [...results.querySelectorAll('a')].find(link => link.href === focusHref);
      (previous || query).focus();
    }
    const incomplete = loaded.size < directories.length;
    retry.hidden = loading || !incomplete;
    let summary = phrase ? (matches.length ? '找到 ' + matches.length + ' 个入口' : '没有匹配的入口，试试其他关键词。') : '常用入口';
    if (loading && phrase) summary = matches.length ? summary + ' · 正在读取目录' : '正在读取目录…';
    if (!loading && incomplete) summary += ' · 部分目录暂时无法读取';
    status.textContent = summary;
  }

  async function loadDirectories() {
    if (loading || loaded.size === directories.length) return;
    loading = true;
    render();
    await Promise.allSettled(directories.filter(directory => !loaded.has(directory)).map(readDirectory));
    loading = false;
    if (dialog.open) render();
  }

  function openSearch() {
    if (dialog.open) return;
    query.value = '';
    dialog.showModal();
    query.focus();
    loadDirectories();
    render();
  }

  if (/Mac|iPhone|iPad/.test(navigator.platform)) document.getElementById('search-shortcut').textContent = '⌘ K';
  trigger.hidden = false;
  trigger.addEventListener('click', openSearch);
  document.getElementById('close-search').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => trigger.focus({preventScroll: true}));
  retry.addEventListener('click', loadDirectories);
  query.addEventListener('input', render);
  document.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !event.isComposing) {
      event.preventDefault();
      openSearch();
    }
  });
  dialog.addEventListener('keydown', event => {
    if (event.isComposing || event.keyCode === 229) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      dialog.close();
      return;
    }
    const links = [...results.querySelectorAll('a')];
    if (!links.length) return;
    const index = links.indexOf(document.activeElement);
    if (event.key === 'Enter' && event.target === query) {
      event.preventDefault();
      links[0].click();
    } else if ((index >= 0 || event.target === query) && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
      event.preventDefault();
      if (event.key === 'ArrowUp' && index <= 0) query.focus();
      else links[Math.min(links.length - 1, index + (event.key === 'ArrowDown' ? 1 : -1))].focus();
    }
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  results.addEventListener('click', event => {
    if (event.target.closest('a') && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) dialog.close();
  });
})();
