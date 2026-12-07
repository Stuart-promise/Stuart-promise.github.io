(() => {
  // account.js owns the live nickname, level and sync status.
  document.addEventListener('DOMContentLoaded', () => {
    const header = document.querySelector('header.hub-head');
    if (!header) return;
    const slot = header.querySelector('.hub-account');
    const link = header.querySelector('.pet-account-link');
    const status = header.nextElementSibling;
    if (!slot || !link || !status?.classList.contains('pet-account-bar')) return;
    const page = header.dataset.hubPage;
    if (page === 'account') link.setAttribute('aria-current', 'page');
    slot.replaceChildren(status, link);

    // Forum topics, search results and section anchors can change without a page load.
    function updateAccountHref() {
      const accountUrl = new URL('account.html', window.PetAccount.base);
      if (!window.PetAccount.session && page !== 'account') {
        accountUrl.searchParams.set('from', page);
        if (location.hash.length > 1) accountUrl.searchParams.set('section', location.hash.slice(1));
      }
      link.href = accountUrl.href;
      for (const action of document.querySelectorAll('a[data-hub-sign-in]')) {
        action.href = accountUrl.href;
      }
    }
    updateAccountHref();
    window.addEventListener('hashchange', updateAccountHref);
    window.addEventListener('pageshow', updateAccountHref);
    window.addEventListener('pet-account-session', updateAccountHref);
  }, {once: true});
})();
