/* Demo: choosing a member marks the row; the page then opens that member in the inspector. */
CH.init('[data-g-member-list]', (wrap) => {
  const rows = [...wrap.querySelectorAll('tbody > tr')];
  wrap.addEventListener('click', (e) => {
    const row = e.target.closest('tbody > tr');
    if (!row || e.target.closest('[interestfor]')) return;
    e.preventDefault();
    for (const r of rows) {
      const on = r === row;
      r.classList.toggle('is-selected', on);
      if (on) r.setAttribute('aria-selected', 'true'); else r.removeAttribute('aria-selected');
    }
    if (e.detail === 0) CH.announce(`已选中 ${row.querySelector('.ch-table-title')?.textContent ?? ''}`);
  });
});
