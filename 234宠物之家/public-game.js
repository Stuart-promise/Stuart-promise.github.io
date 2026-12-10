(() => {
  const game = document.currentScript.dataset.game;
  const message = document.getElementById('message');
  const retry = document.getElementById('retry');
  function submitLaunch(fields) {
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = 'https://111.228.4.20/play/' + game + '/launch';
    form.style.display = 'none';
    for (const [name, value] of Object.entries(fields)) {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = name;
      input.value = value;
      form.append(input);
    }
    document.body.append(form);
    form.submit();
  }
  async function open() {
    retry.hidden = true;
    message.textContent = '正在进入游戏…';
    try {
      await PetAccount.ready;
      PetAccount.assertOwner();
      if (PetAccount.session) {
        const result = await PetAccount.request('/v1/public-games/' + game + '/ticket', {method: 'POST'});
        submitLaunch({ticket: result.ticket});
      } else {
        submitLaunch({guest: '1'});
      }
    } catch (error) {
      message.textContent = error.message;
      retry.hidden = false;
    }
  }
  retry.onclick = open;
  const nav = performance.getEntriesByType?.('navigation')?.[0];
  if (nav?.type === 'back_forward') {
    message.textContent = '已退出游戏。点击“重新进入”可再次进入，或返回游戏大厅。';
    retry.hidden = false;
  } else if (document.prerendering) {
    document.addEventListener('prerenderingchange', open, {once: true});
  } else {
    open();
  }
})();
