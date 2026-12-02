(() => {
  const search = document.getElementById('search');
  const filters = [...document.querySelectorAll('[data-filter]')];
  const games = [...document.querySelectorAll('.game-tile')];
  let category = '';
  const normalize = text => text.normalize('NFKC').toLowerCase().replace(/[’'\s·-]/g, '');
  function show() {
    const query = normalize(search.value);
    let matches = 0;
    for (const game of games) {
      const title = game.querySelector('h3').textContent + game.dataset.alias;
      game.hidden = Boolean(category && game.dataset.category !== category || !normalize(title).includes(query));
      if (!game.hidden) matches++;
    }
    for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.filter === category));
    document.getElementById('count').textContent = '共 ' + matches + ' 款';
    document.getElementById('empty').hidden = matches !== 0;
  }
  for (const button of filters) button.onclick = () => { category = button.dataset.filter; show(); };
  search.addEventListener('input', show);
  document.getElementById('reset').onclick = () => { category = ''; search.value = ''; show(); search.focus(); };
})();
