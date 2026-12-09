/* icons: file-text check */
/* Demo: six reads stream into an open group while the turn's clock runs, then the line says what was done. */
/* Run fn when el is first seen; if the page is not being drawn at all (a background tab), run it anyway. */
const seen = (el, fn) => {
  let done = false;
  const go = () => { if (!done) { done = true; fn(); } };
  CH.inView(el, go);
  let drawn = false;
  requestAnimationFrame(() => { drawn = true; });
  setTimeout(() => { if (!drawn) go(); }, 1200);
};
CH.init('[data-g-tool-group-live]', (group) => {
  const sum = group.querySelector('[data-g-tool-group-sum]');
  const lead = group.querySelector('[data-g-tool-group-lead]');
  const clock = group.querySelector('[data-g-tool-group-clock]');
  const list = group.querySelector('[data-g-tool-group-list]');
  const files = ['src/auth/refresh.ts', 'src/auth/errors.ts', 'src/auth/session.ts', 'src/http/handler.ts', 'tests/auth/login.test.ts', 'docs/auth.md'];
  let timers = [];
  let tick;
  const run = () => {
    for (const t of timers) clearTimeout(t);
    clearInterval(tick);
    timers = [];
    list.replaceChildren();
    group.dataset.state = 'running';
    group.open = true;
    lead.hidden = false;
    clock.hidden = false;
    sum.innerHTML = '<span class="ch-toolgroup-doing">正在读取 <span class="ch-toolgroup-count">1</span> 个文件</span>';
    const started = Date.now();
    tick = setInterval(() => { clock.textContent = `思考 · ${((Date.now() - started) / 1000).toFixed(1)} 秒`; }, 160);
    files.forEach((f, i) => timers.push(setTimeout(() => {
      const item = document.createElement('div');
      item.className = 'ch-toolcall is-new';
      item.dataset.state = 'done';
      item.innerHTML = `<div class="ch-toolcall-row">${CH.icon('file-text', 14, 'ch-toolcall-icon')}<span class="ch-toolcall-verb">read_file</span><span class="ch-toolcall-obj"></span><span class="ch-toolcall-end"><span class="ch-toolcall-time">0.${2 + (i % 4)} 秒</span>${CH.icon('check', 13, 'ch-toolcall-done')}</span></div>`;
      item.querySelector('.ch-toolcall-obj').textContent = f;
      list.append(item);
      const count = sum.querySelector('.ch-toolgroup-count');
      if (!count) return;
      count.textContent = String(i + 1);
      count.classList.remove('is-new');
      void count.offsetWidth;
      count.classList.add('is-new');
    }, 500 + i * 650)));
    timers.push(setTimeout(() => {
      clearInterval(tick);
      group.dataset.state = 'done';
      lead.hidden = true;
      clock.hidden = true;
      sum.textContent = '读取了 6 个文件';
      sum.classList.remove('ch-m-swap');
      void sum.offsetWidth;
      sum.classList.add('ch-m-swap');
      CH.announce('读取了 6 个文件');
    }, 500 + files.length * 650 + 200));
  };
  group.addEventListener('ch:replay', run);
  seen(group, run);
});
