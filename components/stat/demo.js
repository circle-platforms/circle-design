/* icons: arrow-up-right */
/* Demo: a session arrives; the count rolls on to the new value. */
CH.init('[data-g-stat-live]', (box) => {
  const value = box.querySelector('[data-g-stat-value]');
  const delta = box.querySelector('[data-g-stat-delta]');
  const running = box.querySelector('[data-g-stat-running]');
  let n = 13;
  let r = 2;
  const swap = (el, text) => {
    el.classList.remove('ch-m-swap');
    void el.offsetWidth;
    el.textContent = text;
    el.classList.add('ch-m-swap');
  };
  const show = (prevN, prevR) => {
    if (CH.roll) CH.roll(value, n); else CH.countUp(value, n, { from: prevN });
    if (prevR !== r) swap(running, String(r));
    delta.innerHTML = `${CH.icon('arrow-up-right', 12)}比昨天多 ${n - 12}`;
  };
  box.querySelector('[data-g-stat-add]').addEventListener('click', () => { const pn = n; const pr = r; n += 1; r = Math.min(r + 1, 4); show(pn, pr); CH.announce(`会话 · 今天 ${n}`); });
  document.addEventListener('ch:replay', (e) => { if (e.target.contains?.(box)) { const pn = n; n = 13; r = 2; show(0, -1); } });
});
