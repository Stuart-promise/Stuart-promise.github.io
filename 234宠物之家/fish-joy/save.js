(() => {
  'use strict';
  const game = 'fish-joy';
  const key = 'pet234:game:fish-joy:main';
  const account = window.PetAccount;
  let storage, previous, saved, failure, releaseTab;

  function stop(message) {
    if (!failure) {
      failure = new Error(message);
      account.notify(message);
      window.dispatchEvent(new CustomEvent('fishjoy-save-error', {detail: message}));
    }
    return failure;
  }

  function valid(state) {
    return state && Number.isSafeInteger(state.coin) && state.coin >= 0 && state.coin <= 999999 &&
      Number.isInteger(state.power) && state.power >= 1 && state.power <= 7;
  }

  async function open() {
    await account.ready;
    if (navigator.locks) {
      // Keep two live games from spending the same starting balance.
      await new Promise((resolve, reject) => {
        navigator.locks.request('pet234:fish-joy:active:' + account.owner, {ifAvailable: true}, lock => {
          if (!lock) {
            reject(new Error('另一个页面正在玩捕鱼达人，请关闭它后刷新。'));
            return;
          }
          return new Promise(release => { releaseTab = release; resolve(); });
        }).catch(reject);
      });
    }
    storage = await account.open(game);
    if (account.syncState(game) === 'conflict') throw new Error('存档有冲突，请到账号中心选择要保留的版本。');
    previous = storage.getItem(key);
    if (previous !== null) {
      try { saved = JSON.parse(previous); } catch { /* handled below */ }
      if (!valid(saved)) throw new Error('捕鱼达人存档格式异常，请检查存档后重新打开。');
    }
  }

  function record(state) {
    if (!storage || failure || !valid(state)) return false;
    try {
      account.assertOwner();
      if (account.syncState(game) === 'conflict') throw new Error('存档有冲突，请到账号中心选择要保留的版本。');
      if (storage.getItem(key) !== previous) throw new Error('捕鱼达人存档已在另一页面更新，请刷新后继续。');
      if (saved && saved.coin === state.coin && saved.power === state.power) return true;
      const next = {coin: state.coin, power: state.power};
      const raw = JSON.stringify(next);
      storage.setItem(key, raw);
      previous = raw;
      saved = next;
      return true;
    } catch (error) {
      stop(error.message);
      return false;
    }
  }

  function flush() {
    if (storage && !failure) account.flushBeforeExit(game);
  }

  window.addEventListener('pagehide', () => { flush(); releaseTab?.(); });
  window.addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });

  const ready = open().catch(error => { releaseTab?.(); throw stop(error.message); });
  window.FishJoySave = {ready, get: () => saved ? {...saved} : null, record, flush};
})();
