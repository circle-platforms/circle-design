/* Demo: the result chips pick one at a time, as the task list's links do; the workflow choice narrows further. The
   facts line under the toolbar rolls to the new count. */
CH.init('[data-g-toolbar]', (bar) => {
  const out = bar.querySelector('[data-g-toolbar-result]');
  const one = bar.querySelector('[data-g-toolbar-one]');
  const pack = bar.querySelector('[data-g-toolbar-pack]');
  const PAGE = 30;
  const recount = () => {
    const chip = one.querySelector('.ch-chip[aria-pressed="true"]');
    let n = Number(chip?.dataset.gN || PAGE);
    if (pack?.value) n = Math.max(0, Math.round(n / 3));
    const filtered = n !== PAGE;
    if (!n) {
      out.textContent = '本页没有符合筛选的任务。换一个结果或工作流再试。';
    } else {
      out.innerHTML = `本页 <b>${PAGE}</b> 次运行${filtered ? `，筛选后 <b data-g-to>${n}</b> 次` : ''} · 按开始时间排列`;
      const to = out.querySelector('[data-g-to]');
      if (to) CH.countUp(to, n, { from: PAGE, duration: CH.dur('dur-slow', to) * 2 });
    }
    out.classList.remove('is-changing'); void out.offsetWidth; out.classList.add('is-changing');
  };
  /* One result at a time: pressing a chip lets go of the others; pressing the current one keeps it. */
  one.addEventListener('ch-change', (e) => {
    const chip = e.target.closest('.ch-chip');
    if (!chip) return;
    if (chip.getAttribute('aria-pressed') !== 'true') chip.setAttribute('aria-pressed', 'true');
    for (const c of one.querySelectorAll('.ch-chip')) if (c !== chip) c.setAttribute('aria-pressed', 'false');
    requestAnimationFrame(recount);
  });
  pack?.addEventListener('change', () => requestAnimationFrame(recount));
});
