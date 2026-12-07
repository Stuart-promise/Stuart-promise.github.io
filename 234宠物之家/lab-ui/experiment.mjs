import {readFilters, filterParams} from './filters.mjs';

export function mountExperiment({lessons, sources}, labName) {
  const params = new URLSearchParams(location.search);
  const lesson = lessons.find(item => item.id === params.get('id'));
  const stage = document.getElementById('stage');
  const filters = filterParams(readFilters(params, sources)).toString();
  const catalog = './'+(filters ? '?'+filters : '');
  const back = document.getElementById('return');
  if (lesson) {
    document.title = lesson.title+' · '+labName;
    document.getElementById('title').textContent = lesson.title;
    back.href = catalog+'#lesson-'+lesson.id;
    const standalone = document.getElementById('standalone');
    standalone.href = lesson.path;
    standalone.hidden = false;
    const loading = document.createElement('p');
    loading.className = 'loading';
    loading.setAttribute('role','status');
    loading.textContent = '正在打开实验…';
    const frame = document.createElement('iframe');
    frame.title = lesson.title;
    frame.allowFullscreen = true;
    // Keep the iframe laid out while its scripts load. Early taps otherwise reach inert controls.
    frame.style.visibility = 'hidden';
    frame.addEventListener('load',() => {
      frame.style.visibility = '';
      loading.remove();
      const directory = new URL('./',location.href);
      frame.contentDocument?.addEventListener('click',event=>{
        const link = event.target.closest?.('a[target="_top"]');
        if (link && link.origin === directory.origin && link.pathname === directory.pathname) {
          link.href = back.href;
        }
      },true);
    });
    frame.src = lesson.path;
    stage.append(loading,frame);
  } else {
    back.href = catalog+'#catalog';
    document.getElementById('title').textContent = '未找到实验';
    stage.textContent = '这个实验链接无效，请返回目录重新选择。';
    stage.classList.add('missing');
  }
}
