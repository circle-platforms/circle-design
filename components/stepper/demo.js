/* icons: check */
/* Demo: walk the horizontal stepper forward; the finished step draws its check, the next one lights up. */
CH.init('[data-g-steps-live]', (box) => {
  const list = box.querySelector('.ch-steps');
  const say = box.querySelector('[data-g-steps-say]');
  const items = [...list.querySelectorAll('.ch-steps-item')];
  const metas = items.map((it) => it.querySelector('.ch-steps-meta')?.textContent || '');
  const doing = ['正在读取 2 / 3', '正在生成 12 / 17', '正在检查 4 / 7', '正在写入用例库'];
  const done = ['3 份 · 12 秒', '17 条 · 2 小时 21 分', '7 项 · 全部通过', '已交付 17 条'];
  const words = ['已完成', '进行中', '未开始'];
  let at = 1;
  const render = (animate) => {
    items.forEach((it, i) => {
      const state = i < at ? 'done' : i === at ? 'current' : 'pending';
      const prev = it.dataset.state;
      it.dataset.state = state;
      if (state === 'current') it.setAttribute('aria-current', 'step'); else it.removeAttribute('aria-current');
      const mark = it.querySelector('.ch-steps-mark');
      if (state === 'done' && (prev !== 'done' || !animate)) mark.innerHTML = CH.icon('check', 12, animate && prev !== 'done' ? 'ch-m-draw' : '');
      if (state !== 'done') mark.textContent = String(i + 1);
      const meta = it.querySelector('.ch-steps-meta');
      if (meta) meta.textContent = state === 'done' ? done[i] : state === 'current' ? doing[i] : metas[i];
      const hint = it.querySelector('.ch-visually-hidden');
      if (hint) hint.textContent = `，${words[state === 'done' ? 0 : state === 'current' ? 1 : 2]}`;
    });
    if (say) say.textContent = at >= items.length ? '全部完成' : `第 ${at + 1} 步 · 进行中`;
  };
  box.querySelector('[data-g-steps-next]').addEventListener('click', () => {
    at = at >= items.length ? 0 : at + 1;
    render(true);
    CH.announce(at >= items.length ? '全部完成' : `第 ${at + 1} 步：${items[at].querySelector('.ch-steps-title').firstChild.textContent} · 进行中`);
  });
  box.addEventListener('ch:replay', () => { at = 1; render(false); });
  render(false);
});
