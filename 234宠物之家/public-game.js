(() => {
  const game = document.currentScript.dataset.game;
  const message = document.getElementById('message');
  const retry = document.getElementById('retry');
  async function open() {
    retry.hidden = true;
    try {
      await PetAccount.ready;
      PetAccount.assertOwner();
      const destination = new URL('https://111.228.4.20/play/' + game + '/');
      if (PetAccount.session) {
        const result = await PetAccount.request('/v1/public-games/' + game + '/ticket', {method:'POST'});
        destination.hash = new URLSearchParams({ticket:result.ticket});
      } else destination.hash = 'guest=1';
      location.replace(destination.href);
    } catch (error) {
      message.textContent = error.message;
      retry.hidden = false;
    }
  }
  retry.onclick = open;
  if (document.prerendering) document.addEventListener('prerenderingchange',open,{once:true});
  else open();
})();
