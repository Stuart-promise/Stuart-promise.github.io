import {levelNames, readFilters, filterParams} from './filters.mjs';

export function mountDirectory({lessons, sources, sections}) {
  const $ = id => document.getElementById(id);
  const state = readFilters(new URLSearchParams(location.search), sources);
  const buttons = [...$('levels').querySelectorAll('button')];
  for (const [id, label] of Object.entries(sources)) $('source').add(new Option(label,id));

  function element(tag, text, className) {
    const el = document.createElement(tag);
    el.textContent = text;
    if (className) el.className = className;
    return el;
  }
  function card(lesson, filters) {
    const params = new URLSearchParams(filters);
    params.set('id',lesson.id);
    const link = document.createElement('a');
    link.href = './experiment.html?'+params;
    link.className = 'lesson';
    link.id = 'lesson-'+lesson.id;
    const meta = element('span',levelNames[lesson.level]+' · '+sources[lesson.source],'meta');
    const arrow = element('span','↗','arrow');
    arrow.setAttribute('aria-hidden','true');
    link.append(meta,element('h4',lesson.title),element('p',lesson.description),arrow);
    return link;
  }
  function render() {
    buttons.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.level === state.level)));
    $('source').value = state.source;
    if ($('query').value !== state.query) $('query').value = state.query;
    const words = state.query.toLowerCase().trim().split(/\s+/u).filter(Boolean);
    const filtered = lessons.filter(lesson => {
      if (state.level !== 'all' && lesson.level !== 'both' && state.level !== lesson.level) return false;
      if (state.source !== 'all' && state.source !== lesson.source) return false;
      const text = [lesson.title,lesson.topic,lesson.description,sources[lesson.source]].join(' ').toLowerCase();
      return words.every(word => text.includes(word));
    });
    const params = filterParams(state);
    const groups = document.createDocumentFragment();
    sections.forEach((name,index) => {
      const rows = filtered.filter(lesson => lesson.group === index);
      if (!rows.length) return;
      const section = document.createElement('section');
      section.className = 'group';
      section.append(element('h3',name));
      const grid = document.createElement('div');
      grid.className = 'grid';
      rows.forEach(lesson => grid.append(card(lesson,params)));
      section.append(grid);
      groups.append(section);
    });
    $('count').textContent = '共 '+filtered.length+' 项';
    $('results').replaceChildren(groups);
    $('empty').hidden = filtered.length !== 0;
  }
  function change(next) {
    Object.assign(state,next);
    const url = new URL(location.href);
    url.search = filterParams(state).toString();
    history.replaceState(null,'',url);
    render();
  }
  buttons.forEach(button => button.addEventListener('click',()=>change({level:button.dataset.level})));
  $('source').addEventListener('change',event=>change({source:event.target.value}));
  $('query').addEventListener('input',event=>change({query:event.target.value}));
  $('clear').addEventListener('click',()=>{
    change({level:'all',source:'all',query:''});
    $('query').focus();
  });
  render();
  // The cards are created after parsing the document, so return links need an explicit scroll.
  const returnTo = document.getElementById(location.hash.slice(1));
  if (returnTo?.classList.contains('lesson')) {
    returnTo.focus({preventScroll:true});
    returnTo.scrollIntoView({block:'center'});
  }
}
