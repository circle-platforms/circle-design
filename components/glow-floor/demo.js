/* Demo: the glow rises while work runs and settles when it is done. */
CH.init('[data-g-floor]', (box) => {
  const text = box.querySelector('[data-g-floor-text]');
  const btn = box.querySelector('[data-g-floor-toggle]');
  const set = (working) => {
    box.classList.toggle('is-quiet', !working);
    text.classList.toggle('ch-m-sheen', working);
    text.textContent = working ? '正在运行 npm test' : '测试全部通过 · 12.8 秒';
    btn.textContent = working ? '完成' : '再运行一次';
  };
  btn.addEventListener('click', () => set(box.classList.contains('is-quiet')));
  box.addEventListener('ch:replay', () => set(true));
});
