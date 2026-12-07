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
})();
