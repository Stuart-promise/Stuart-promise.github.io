const el = id => document.getElementById(id);
const dialog = el('file-tools');
const list = el('level-list');
const status = value => { el('file-status').textContent = value; };
let files = new Map();
let directory, db, loaded, unity, pngUrl;

function openLibrary() {
  const account = window.PetAccount;
  account.assertOwner();
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('pet234-parabox-levels-v1:' + account.owner, 1);
    request.onupgradeneeded = () => request.result.createObjectStore('levels');
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}
function checkPath(path) {
  if (path.split('/').some(part => !part || part === '.' || part === '..' || /[\\\u0000-\u001f]/.test(part))) {
    throw Error('关卡路径无效：' + path);
  }
  return path;
}
function mount(path, bytes) {
  const {fs, root} = directory;
  const parts = path.split('/');
  let parent = root;
  for (const part of parts.slice(0, -1)) {
    parent += '/' + part;
    if (!fs.analyzePath(parent).exists) fs.mkdir(parent);
  }
  fs.writeFile(root + '/' + path, bytes);
}
function refresh() {
  const selected = list.value;
  list.replaceChildren();
  for (const path of [...files.keys()].sort((a,b) => a.localeCompare(b))) list.add(new Option(path, path));
  if (files.has(selected)) list.value = selected;
  if (!list.length) list.add(new Option('尚未导入关卡', ''));
  el('export-level').disabled = !files.size;
  list.disabled = !files.size;
}
async function init() {
  db = await openLibrary();
  const rows = await new Promise((resolve, reject) => {
    const entries = new Map();
    const tx = db.transaction('levels');
    const cursor = tx.objectStore('levels').openCursor();
    cursor.onsuccess = () => {
      const item = cursor.result;
      if (item) { entries.set(item.key, item.value); item.continue(); }
    };
    tx.oncomplete = () => resolve(entries);
    tx.onabort = () => reject(tx.error);
  });
  window.PetAccount.assertOwner();
  for (const [path, bytes] of rows) mount(checkPath(path), bytes);
  files = rows;
  refresh();
}
async function bind() {
  if (directory) return;
  directory = window.ParaboxLevelDirectory;
  if (!directory) return;
  el('show-files').hidden = false;
  loaded = init();
  try { await loaded; } catch (error) { status('读取本机关卡失败：' + error.message); }
}
async function importFiles(selection) {
  await loaded;
  const pending = new Map();
  for (const file of selection) {
    if (!/\.txt$/i.test(file.name)) continue;
    const path = checkPath(file.webkitRelativePath ? file.webkitRelativePath.replace(/^custom_levels\//, '') : file.name);
    if (pending.has(path)) throw Error('所选文件中有重名关卡：' + path);
    pending.set(path, new Uint8Array(await file.arrayBuffer()));
  }
  if (!pending.size) { status('请选择 .txt 关卡文件'); return; }
  const paths = new Set([...files.keys(), ...pending.keys()]);
  for (const path of paths) {
    const parts = path.split('/');
    for (let i = 1; i < parts.length; i++) {
      if (paths.has(parts.slice(0, i).join('/'))) throw Error('关卡和文件夹重名：' + path);
    }
  }
  const duplicates = [...pending.keys()].filter(path => files.has(path));
  if (duplicates.length && !window.confirm('已有 ' + duplicates.length + ' 个同名关卡。要替换这些关卡吗？')) return;
  window.PetAccount.assertOwner();
  await new Promise((resolve, reject) => {
    const tx = db.transaction('levels', 'readwrite');
    for (const [path, bytes] of pending) tx.objectStore('levels').put(bytes, path);
    tx.oncomplete = resolve;
    tx.onabort = () => reject(tx.error);
  });
  window.PetAccount.assertOwner();
  for (const [path, bytes] of pending) { mount(path, bytes); files.set(path, bytes); }
  refresh(); status('已导入 ' + pending.size + ' 个关卡');
}
function picker(buttonId, inputId) {
  const input = el(inputId);
  el(buttonId).onclick = () => input.click();
  input.onchange = async () => {
    const selection = [...input.files];
    input.value = '';
    el('pick-levels').disabled = el('pick-folder').disabled = true;
    try { await importFiles(selection); } catch (error) { status('导入失败：' + error.message); }
    finally { el('pick-levels').disabled = el('pick-folder').disabled = false; }
  };
}
picker('pick-levels', 'level-input'); picker('pick-folder', 'folder-input');
el('pick-folder').hidden = !('webkitdirectory' in el('folder-input'));
el('export-level').onclick = () => {
  try {
    window.PetAccount.assertOwner();
    const path = list.value;
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([files.get(path)], {type:'text/plain'}));
    link.download = path.split('/').at(-1);
    link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  } catch (error) { status(error.message); }
};
el('show-files').onclick = () => dialog.showModal();
el('close-files').onclick = () => dialog.close();
dialog.addEventListener('close', () => el('game').focus());
dialog.addEventListener('keydown', event => event.stopPropagation());
window.addEventListener('parabox-level-directory', bind);
window.addEventListener('parabox-player-ready', event => {
  unity = event.detail; el('capture-frame').disabled = false;
});
el('capture-frame').onclick = () => {
  try { status('正在截取画面…'); unity.SendMessage('World','DownloadScreenshot'); }
  catch (error) { status(error.message); }
};
window.addEventListener('parabox-screenshot', event => {
  if (pngUrl) URL.revokeObjectURL(pngUrl);
  pngUrl = URL.createObjectURL(event.detail.png);
  const link = el('screenshot-link');
  link.href = pngUrl; link.download = event.detail.name; link.hidden = false;
  link.click(); status('截图已生成，可重新下载');
});
refresh();
bind();
