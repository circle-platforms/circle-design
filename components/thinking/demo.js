/* Demo: the newest heading changes as the model writes, then the label takes the duration and the heading stays. */
/* Run fn when el is first seen; if the page is not being drawn at all (a background tab), run it anyway. */
const seen = (el, fn) => {
  let done = false;
  const go = () => { if (!done) { done = true; fn(); } };
  CH.inView(el, go);
  let drawn = false;
  requestAnimationFrame(() => { drawn = true; });
  setTimeout(() => { if (!drawn) go(); }, 1200);
};
CH.init('[data-g-thinking-live]', (el) => {
  const label = el.querySelector('.ch-think-label');
  const line = el.querySelector('.ch-think-line');
  const lines = ['读出登录接口现有的错误码', '找出 500 的来源', '确定改动范围'];
  let timers = [];
  const run = () => {
    for (const t of timers) clearTimeout(t);
    timers = [];
    el.open = false;
    el.dataset.state = 'active';
    label.textContent = '思考';
    lines.forEach((text, i) => timers.push(setTimeout(() => {
      line.textContent = text;
      line.classList.remove('is-new');
      void line.offsetWidth;
      line.classList.add('is-new');
    }, i * 1100)));
    timers.push(setTimeout(() => {
      el.dataset.state = 'done';
      label.textContent = '思考 12.4 秒';
      CH.announce('思考 12.4 秒');
    }, lines.length * 1100 + 300));
  };
  el.addEventListener('ch:replay', run);
  seen(el, run);
});
