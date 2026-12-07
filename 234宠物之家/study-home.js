(() => {
  const filters = document.getElementById('lab-filters');
  const buttons = filters.querySelectorAll('button[data-filter]');
  const labs = document.querySelectorAll('.lab-card[data-subject]');

  filters.addEventListener('click', (event) => {
    const selected = event.target.closest('button[data-filter]');
    if (!selected) return;
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button === selected));
    }
    for (const lab of labs) {
      lab.hidden = selected.dataset.filter !== 'all' && selected.dataset.filter !== lab.dataset.subject;
    }
  });
  filters.hidden = false;

  // account.js creates the controls when the DOM is ready and keeps these nodes updated.
  document.addEventListener('DOMContentLoaded', () => {
    const account = document.getElementById('study-account');
    const link = document.querySelector('.site-head .pet-account-link');
    const status = document.querySelector('.pet-account-bar');
    if (link && status) account.append(status, link);
  }, {once: true});
})();
