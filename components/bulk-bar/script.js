/* Bulk selection. The bar names its list with data-for="<id>"; rows carry input[data-ch-select], the header
   input[data-ch-select-all]. The bar rises in with the first selection and leaves when it is cleared. */
CH.init('.ch-bulkbar[data-for]', (bar) => {
  const list = document.getElementById(bar.dataset.for);
  if (!list) return;
  const count = bar.querySelector('.ch-bulkbar-count b');
  const all = list.querySelector('[data-ch-select-all]');
  const boxes = () => [...list.querySelectorAll('input[data-ch-select]')].filter((b) => !b.disabled);
  let shown = !bar.hidden;

  const show = (on) => {
    if (on === shown) return;
    shown = on;
    bar.classList.remove('is-entering', 'is-leaving');
    if (on) {
      bar.hidden = false;
      if (CH.motionOK()) { void bar.offsetWidth; bar.classList.add('is-entering'); }
    } else if (CH.motionOK()) {
      bar.classList.add('is-leaving');
      bar.addEventListener('animationend', () => { if (!shown) { bar.hidden = true; bar.classList.remove('is-leaving'); } }, { once: true });
    } else bar.hidden = true;
  };

  const sync = (announce) => {
    const list2 = boxes();
    const n = list2.filter((b) => b.checked).length;
    const before = Number(count?.textContent) || 0;
    if (count && before !== n) CH.countUp ? CH.countUp(count, n, { from: before, format: 'raw', duration: CH.dur ? CH.dur('dur-slow', count) : 320 }) : (count.textContent = String(n));
    if (all) {
      all.checked = n > 0 && n === list2.length;
      all.indeterminate = n > 0 && n < list2.length;
    }
    for (const b of list2) b.closest('[data-ch-row]')?.classList.toggle('is-selected', b.checked);
    show(n > 0);
    if (announce) CH.announce(n ? `已选 ${n} 条` : '已取消选择');
  };

  const clear = () => {
    const had = boxes().some((b) => b.checked);
    for (const b of boxes()) b.checked = false;
    sync(true);
    if (had) (all || list.querySelector('input[data-ch-select]:not(:disabled)'))?.focus();
  };

  list.addEventListener('change', (e) => {
    if (e.target.matches('[data-ch-select-all]')) {
      const on = e.target.checked;
      for (const b of boxes()) b.checked = on;
    }
    if (e.target.matches('[data-ch-select], [data-ch-select-all]')) sync(true);
  });
  list.addEventListener('keydown', (e) => { if (e.key === 'Escape' && boxes().some((b) => b.checked)) { e.preventDefault(); clear(); } });
  bar.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); clear(); } });
  bar.querySelector('[data-ch-bulk-clear]')?.addEventListener('click', clear);
  sync(false);
});
