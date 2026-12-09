/* The result card is refreshed in place when the run changes (the console re-renders it on task.updated and
   request.updated). What comes in is shown arriving: a new result label comes up out of a blur where the old one
   stood and its dot jumps once; a new headline or list rises into place; a heading whose words change swaps them.
   The new result is announced once. */
CH.init('.ch-run-result', (card) => {
  const again = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  const said = () => [...card.querySelectorAll('.ch-run-state .ch-badge')].map((b) => b.textContent.trim()).join('，');
  let last = said();
  new MutationObserver((records) => {
    let labels = false;
    for (const r of records) {
      const target = r.target instanceof Element ? r.target : null;
      if (target?.matches('.ch-run-title')) { again(target, 'ch-m-swap'); continue; }
      let i = 0;
      for (const n of r.addedNodes) {
        if (!(n instanceof HTMLElement)) continue;
        if (n.matches('.ch-badge') && n.parentElement?.matches('.ch-run-state')) {
          labels = true;
          again(n, n.previousElementSibling ? 'ch-m-pop' : 'ch-m-swap');
          n.querySelector('.ch-dot')?.classList.add('ch-m-blip');
        } else if (n.matches('.ch-run-headline, .ch-run-note, .ch-run-asks, .ch-run-more')) {
          n.style.setProperty('--i', String(i++));
          again(n, 'ch-m-rise');
        }
      }
    }
    if (!labels) return;
    const now = said();
    if (now && now !== last) CH.announce(`任务结果：${now}`);
    last = now;
  }).observe(card, { childList: true, subtree: true });
});
