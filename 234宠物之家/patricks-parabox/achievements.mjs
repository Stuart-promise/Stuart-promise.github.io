import {achievementNames} from './achievement-names.mjs';

const button = document.getElementById('show-achievements');
const dialog = document.getElementById('achievements-panel');
const count = document.getElementById('achievement-count');
const list = document.getElementById('achievement-list');

function show() {
  list.replaceChildren();
  try {
    const prefs = window.ParaboxCloud.exportSnapshot().files['prefs.txt'];
    const unlocked = new Set();
    for (const line of (prefs ? atob(prefs) : '').split(/\r\n?|\n/)) {
      if (line === '#') break;
      if (line.startsWith('web_achievement ')) unlocked.add(line.slice('web_achievement '.length));
    }
    const earned = achievementNames.filter(([id]) => unlocked.has(id));
    count.textContent = '已获得 ' + earned.length + ' / ' + achievementNames.length + ' 项';
    for (const [, title, description] of earned) {
      const name = document.createElement('dt');
      name.textContent = title;
      list.append(name);
      if (description !== title) {
        const details = document.createElement('dd');
        details.textContent = description;
        list.append(details);
      }
    }
  } catch (error) {
    count.textContent = error.message;
  }
  dialog.showModal();
}

window.addEventListener('parabox-player-ready', () => { button.hidden = false; });
button.addEventListener('click', show);
document.getElementById('close-achievements').onclick = () => dialog.close();
dialog.addEventListener('keydown', event => event.stopPropagation());
dialog.addEventListener('close', () => document.getElementById('game').focus());
