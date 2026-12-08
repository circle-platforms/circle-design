/* "全部展开 / 全部收起": one button per accordion; its label follows whatever the user opened by hand. */
CH.init('.ch-accordion', (acc) => {
  const btn = acc.querySelector('[data-ch-accordion-all]');
  if (!btn) return;
  const items = () => [...acc.querySelectorAll(':scope > .ch-accordion-item')];
  const sync = () => {
    const allOpen = items().every((d) => d.open);
    btn.textContent = allOpen ? '全部收起' : '全部展开';
    btn.setAttribute('aria-pressed', String(allOpen));
  };
  btn.addEventListener('click', () => {
    const open = !items().every((d) => d.open);
    for (const d of items()) d.open = open;
    sync();
    CH.announce(open ? '已全部展开' : '已全部收起');
  });
  acc.addEventListener('toggle', sync, true);
  sync();
});
