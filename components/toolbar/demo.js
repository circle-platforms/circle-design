/* Demo: every change in the toolbar recomputes a fake result count; the line fades to its new value. */
CH.init('[data-g-toolbar]', (bar) => {
  const out = bar.querySelector('[data-g-toolbar-result]');
  const days = () => Number(bar.querySelector('[aria-label="时间范围"] [aria-checked="true"]')?.dataset.value || 7);
  const recount = () => {
    const pressed = [...bar.querySelectorAll('.ch-chip[aria-pressed="true"][data-g-n]')];
    let n = pressed.length ? pressed.reduce((s, c) => s + Number(c.dataset.gN), 0) : 1296;
    n = Math.round(n * (days() / 30));
    const removable = bar.querySelectorAll('[data-g-toolbar-applied] .ch-chip--removable').length;
    n = Math.round(n / (1 + removable * 2));
    const q = bar.querySelector('.ch-search input')?.value.trim();
    if (q) n = Math.max(0, Math.round(n / (q.length + 2)));
    const b = out.querySelector('b');
    if (n && b) {
      const from = Number(b.textContent.replace(/,/g, '')) || 0;
      if (from !== n) CH.countUp(b, n, { from, duration: CH.dur('dur-slow', b) * 2 });
    } else {
      out.innerHTML = n ? `找到 <b>${CH.fmt.num(n)}</b> 条` : '没有符合筛选的条目。去掉一个筛选再试。';
      out.classList.remove('is-changing'); void out.offsetWidth; out.classList.add('is-changing');
    }
  };
  bar.addEventListener('ch-change', () => requestAnimationFrame(recount));
  bar.addEventListener('ch-remove', () => requestAnimationFrame(recount));
  bar.addEventListener('ch-search', (e) => {
    recount();
    const box = e.target.closest('.ch-search');
    if (box && CH.searchDone) CH.searchDone(box, 0, '');
  });
  recount();
});
