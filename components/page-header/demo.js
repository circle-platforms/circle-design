/* Demo: a click on a tab or a period makes it current; the block glides there. */
CH.init('[data-g-tabs]', (box) => {
  box.addEventListener('click', (e) => {
    const a = e.target.closest('a, button');
    if (!a || !box.contains(a)) return;
    e.preventDefault();
    const bar = a.closest('.ch-page-tabs');
    if (!bar) return;
    for (const x of bar.querySelectorAll(':scope > a')) x.removeAttribute('aria-current');
    a.setAttribute('aria-current', 'page');
  });
});
