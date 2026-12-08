/* Demo: draw the console frame at a chosen width, scaled to fit the stage. Under 1180 a row opens the detail in place
   of the list, and “返回列表” goes back. Links and forms in the frame go nowhere. */
CH.init('[data-g-shell]', (shell) => {
  const view = shell.querySelector('.g-shell-view');
  const app = shell.querySelector('.ch-app');
  const seg = shell.querySelector('[data-g-shell-width]');
  const say = shell.querySelector('[data-g-shell-say]');
  const H = Number(shell.dataset.h || 780);
  const side = app.querySelector('[data-g-shell-side]');
  let W = 1440;
  const words = side
    ? { 1440: '导航 · 主区 · 详情', 1100: '导航 · 主区；点一行看详情', 700: '导航收成一行；点一行看详情' }
    : { 1440: '导航 · 主区', 1100: '导航 · 主区', 700: '导航收成一行 · 主区' };
  const fit = () => {
    const s = Math.min(1, view.clientWidth / W);
    app.style.setProperty('width', `${W}px`);
    app.style.setProperty('height', `${H}px`);
    app.style.setProperty('--app-h', `${H}px`);
    app.style.setProperty('transform', `scale(${s})`);
    view.style.setProperty('height', `${Math.round(H * s)}px`);
  };
  const again = (el) => { el.classList.remove('is-entering'); void el.offsetWidth; el.classList.add('is-entering'); };
  seg?.addEventListener('ch-change', (e) => {
    W = Number(e.detail.value);
    app.classList.remove('is-detail');
    say.textContent = words[W];
    fit();
  });
  app.addEventListener('submit', (e) => e.preventDefault());
  app.addEventListener('click', (e) => {
    const a = e.target.closest('a, button');
    if (a && app.contains(a)) e.preventDefault();
    if (e.target.closest('.ch-inspector-back')) {
      app.classList.remove('is-detail');
      again(app.querySelector('.ch-app-pane'));
      return;
    }
    const tr = e.target.closest('[data-g-shell-rows] tbody tr');
    if (!tr || e.target.closest('input')) return;
    for (const r of tr.parentElement.children) r.classList.toggle('is-selected', r === tr);
    if (side) {
      const title = side.querySelector('.ch-inspector-title');
      title.textContent = tr.querySelector('.ch-table-title').textContent;
      if (W < 1180) { app.classList.add('is-detail'); again(side); }
      else again(title);
    }
  });
  new ResizeObserver(fit).observe(view);
  fit();
});
