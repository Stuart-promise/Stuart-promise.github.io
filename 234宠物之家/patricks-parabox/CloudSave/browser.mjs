import {capture, createSession, restore} from './parabox-cloud.mjs';

function chooseConflict({local, remote}) {
  function progress(save) {
    const slots = [];
    for (let slot = 0; slot < 4; slot++) {
      const encoded = save.files['save' + slot + '.txt'];
      if (!encoded) continue;
      const lines = new TextDecoder().decode(Uint8Array.from(atob(encoded), c => c.charCodeAt(0))).split(/\r?\n/);
      let section, won = 0;
      for (const line of lines) {
        if (line.startsWith('-section ')) section = line;
        else if (line && !line.startsWith('#') &&
          (section === '-section won' || (section === '-section levels' && /^\S+ 1 [01]$/.test(line)))) won++;
      }
      slots.push('槽 ' + (slot + 1) + ' 已过 ' + won + ' 关');
    }
    return slots.length ? slots.join('，') : '无关卡进度';
  }
  return new Promise(resolve => {
    const dialog = document.createElement('dialog');
    const heading = document.createElement('h2');
    heading.textContent = '选择要继续使用的存档';
    const description = document.createElement('p');
    description.textContent = '本机和云端都有更新。选择后，另一份会备份在此设备。';
    dialog.append(heading, description);
    function finish(choice) {
      dialog.close(); dialog.remove(); resolve(choice);
    }
    for (const [value, title, save] of [['local', '本机', local], ['cloud', '云端', remote]]) {
      const button = document.createElement('game-key');
      button.textContent = title + '（' + progress(save) + '）';
      button.onclick = () => finish(value);
      dialog.append(button);
    }
    dialog.oncancel = event => { event.preventDefault(); finish(null); };
    document.body.append(dialog);
    dialog.showModal();
  });
}

// Call before createUnityInstance. The game gets its own in-memory directory;
// account and guest data live in separate journals outside Unity's shared IDBFS.
export async function prepareCloud({account = window.PetAccount, onStatus = text => account.notify(text),
    onConflict = chooseConflict} = {}) {
  if (!account) throw Error('请先加载网站账号服务');
  if (window.ParaboxCloud) throw Error('此页面已打开游戏');
  await account.ready;
  let release;
  if (navigator.locks) {
    await new Promise((resolve, reject) => {
      navigator.locks.request('pet234:parabox:' + account.owner, {ifAvailable: true}, lock => {
        if (!lock) { reject(Error('此账号已在另一标签页打开《Patrick’s Parabox》，请先关闭那个标签页')); return; }
        return new Promise(done => { release = done; resolve(); });
      }).catch(reject);
    });
  }
  const session = createSession({account, storage: localStorage, onStatus, chooseConflict: onConflict});
  try { await session.prepare(); } catch (error) { release?.(); throw error; }
  let timer;
  function flush() { session.flush().catch(error => onStatus(error.message)); }
  function changed(fs, root) {
    try {
      session.record(capture(fs, root));
      clearTimeout(timer);
      timer = setTimeout(flush, 180);
    } catch (error) { onStatus(error.message); throw error; }
  }
  function visibility() { if (document.hidden) flush(); }
  const bridge = {
    mount(fs, root) { restore(fs, root, session.snapshot()); },
    changed,
    flush: session.flush,
    exportSnapshot: session.snapshot,
    close() {
      clearTimeout(timer);
      clearInterval(retry);
      window.removeEventListener('online', flush);
      window.removeEventListener('pagehide', pagehide);
      document.removeEventListener('visibilitychange', visibility);
      release?.();
      if (window.ParaboxCloud === bridge) delete window.ParaboxCloud;
    }
  };
  function pagehide(event) {
    flush();
    if (!event.persisted) bridge.close();
  }
  const retry = setInterval(flush, 30000);
  window.addEventListener('online', flush);
  window.addEventListener('pagehide', pagehide);
  document.addEventListener('visibilitychange', visibility);
  window.ParaboxCloud = bridge;
  flush();
  return bridge;
}
