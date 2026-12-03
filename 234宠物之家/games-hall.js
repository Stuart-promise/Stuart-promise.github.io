(() => {
  const search = document.getElementById('search');
  const filters = [...document.querySelectorAll('[data-filter]')];
  const games = [...document.querySelectorAll('.game-tile')];
  const fromLink = () => location.hash === '#ported' ? '移植游戏' : '';
  let category = fromLink();
  const normalize = text => text.normalize('NFKC').toLowerCase().replace(/[’'\s·-]/g, '');
  function show() {
    const query = normalize(search.value);
    let matches = 0;
    for (const game of games) {
      const title = game.querySelector('h3').textContent + game.dataset.alias;
      const included = !category || category === game.dataset.category || category === game.dataset.collection;
      game.hidden = !included || !normalize(title).includes(query);
      if (!game.hidden) matches++;
    }
    for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.filter === category));
    document.getElementById('library').textContent = category || '全部游戏';
    document.getElementById('count').textContent = '共 ' + matches + ' 款';
    document.getElementById('empty').hidden = matches !== 0;
  }
  function select(value) {
    category = value;
    if (category === '移植游戏' || fromLink()) {
      const url = new URL(location.href);
      url.hash = category === '移植游戏' ? 'ported' : '';
      history.replaceState(history.state, '', url);
    }
    show();
  }
  for (const button of filters) button.onclick = () => select(button.dataset.filter);
  search.addEventListener('input', show);
  document.getElementById('reset').onclick = () => { search.value = ''; select(''); search.focus(); };
  window.addEventListener('hashchange', () => { category = fromLink(); show(); });
  window.addEventListener('pageshow', show);
  show();
})();
