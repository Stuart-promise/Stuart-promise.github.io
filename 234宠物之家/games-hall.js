(() => {
  const search = document.getElementById('search');
  const filters = [...document.querySelectorAll('[data-filter]')];
  const games = [...document.querySelectorAll('.game-tile')];
  const account = window.PetAccount;
  const catalog = new Map();
  for (const tile of games) {
    const id = new URL(tile.href).pathname.split('/').filter(Boolean).pop().replace(/\.html$/, '');
    const title = tile.querySelector('h3').textContent;
    const wrapper = document.createElement('div');
    wrapper.className = 'game-entry';
    tile.before(wrapper);
    wrapper.append(tile);
    const star = document.createElement('button');
    star.type = 'button';
    star.className = 'favorite-star';
    wrapper.append(star);
    catalog.set(id, {tile, title, star});
    star.onclick = () => {
      try {
        account.assertOwner();
        const favorites = readList('favorites');
        const next = favorites.includes(id) ? favorites.filter(item => item !== id) : [...favorites, id];
        localStorage.setItem(storageKey('favorites'), JSON.stringify(next));
        renderShelf();
      } catch (error) {
        const notice = document.getElementById('library-notice');
        notice.textContent = error.name === 'Error' ? error.message : '无法保存收藏，请检查浏览器存储空间。';
        notice.hidden = false;
      }
    };
  }
  function storageKey(list) { return 'pet234:hall:' + list + ':' + account.owner; }
  function readList(list) {
    try {
      account.assertOwner();
      const value = JSON.parse(localStorage.getItem(storageKey(list)) || '[]');
      return Array.isArray(value) ? [...new Set(value.filter(id => catalog.has(id)))] : [];
    } catch { return []; }
  }
  function shortcuts(list, containerId, rowId) {
    const container = document.getElementById(containerId);
    container.replaceChildren(...list.map(id => {
      const {tile, title} = catalog.get(id);
      const link = document.createElement('a');
      link.href = tile.href;
      link.textContent = title;
      return link;
    }));
    document.getElementById(rowId).hidden = !list.length;
  }
  function renderShelf() {
    const recent = readList('recent').slice(0, 3);
    const favorites = readList('favorites');
    shortcuts(recent, 'recent-games', 'recent-row');
    shortcuts(favorites, 'favorite-games', 'favorite-row');
    document.getElementById('my-games').hidden = !recent.length && !favorites.length;
    for (const [id, {star, title}] of catalog) {
      const saved = favorites.includes(id);
      star.textContent = saved ? '★' : '☆';
      star.setAttribute('aria-pressed', String(saved));
      star.setAttribute('aria-label', '收藏' + title);
      star.title = (saved ? '取消收藏' : '收藏') + title;
    }
  }
  // Older offline launchers can still serve their cached account script.
  // Remember launches from the hall even when the destination is offline.
  function rememberLaunch(event) {
    if (event.defaultPrevented || (event.type === 'auxclick' && event.button !== 1)) return;
    const link = event.target.closest('.game-tile, .game-shortcuts a');
    if (!link) return;
    const id = new URL(link.href).pathname.split('/').filter(Boolean).pop().replace(/\.html$/, '');
    if (!catalog.has(id)) return;
    try {
      account.assertOwner();
      const recent = [id, ...readList('recent').filter(item => item !== id)].slice(0, 3);
      localStorage.setItem(storageKey('recent'), JSON.stringify(recent));
    } catch { /* Navigation is available without local storage. */ }
  }
  document.addEventListener('click', rememberLaunch);
  document.addEventListener('auxclick', rememberLaunch);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) renderShelf(); });
  window.addEventListener('storage', renderShelf);
  window.addEventListener('pet-account-session', renderShelf);
  window.addEventListener('pageshow', renderShelf);
  renderShelf();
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
      game.parentElement.hidden = game.hidden;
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
