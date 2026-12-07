import {lessons, readFilters, filterParams} from './catalog.mjs';

const params = new URLSearchParams(location.search);
const lesson = lessons.find(item => item.id === params.get('id'));
const stage = document.getElementById('stage');
const filters = filterParams(readFilters(params)).toString();
const catalog = './'+(filters ? '?'+filters : '');
const back = document.getElementById('return');
if (lesson) {
  document.title = lesson.title+' · 化学实验室';
  document.getElementById('title').textContent = lesson.title;
  back.href = catalog+'#lesson-'+lesson.id;
  const standalone = document.getElementById('standalone');
  standalone.href = lesson.path;
  standalone.hidden = false;
  const frame = document.createElement('iframe');
  frame.title = lesson.title;
  frame.allow = 'fullscreen';
  frame.allowFullscreen = true;
  frame.addEventListener('load',() => {
    const directory = new URL('./',location.href).href;
    for (const link of frame.contentDocument?.querySelectorAll('a[target="_top"]') || []) {
      if (link.href === directory) link.href = back.href;
    }
  });
  frame.src = lesson.path;
  stage.append(frame);
} else {
  back.href = catalog+'#catalog';
  document.getElementById('title').textContent = '未找到实验';
  stage.textContent = '这个实验链接无效，请返回目录重新选择。';
  stage.classList.add('missing');
}
