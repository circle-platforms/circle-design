/* icons: file-text chevron-right */
/* Demo: six reads stream into an open group, then it folds into its summary. */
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
  const end = group.querySelector('[data-g-tool-group-end]');
  const list = group.querySelector('[data-g-tool-group-list]');
  const files = ['src/auth/refresh.ts', 'src/auth/errors.ts', 'src/auth/session.ts', 'src/http/handler.ts', 'tests/auth/login.test.ts', 'docs/auth.md'];
  const chev = CH.icon('chevron-right', 14, 'ch-toolgroup-chev');
  let timers = [];
  const run = () => {
    for (const t of timers) clearTimeout(t);
    timers = [];
    list.replaceChildren();
    group.dataset.state = 'running';
    group.open = true;
    sum.innerHTML = '<span class="ch-toolgroup-doing">正在读取</span> <span class="ch-toolgroup-count">0</span> / 6 个文件';
    end.innerHTML = `<span class="ch-toolgroup-spin" aria-hidden="true"></span>${chev}`;
    files.forEach((f, i) => timers.push(setTimeout(() => {
      const item = document.createElement('div');
      item.className = 'ch-toolgroup-item is-new';
      item.innerHTML = `<div class="ch-toolcall" data-state="done"><div class="ch-toolcall-row">${CH.icon('file-text', 14, 'ch-toolcall-icon')}<span class="ch-toolcall-verb">读取</span><code class="ch-toolcall-obj"></code><span class="ch-toolcall-end"><span class="ch-toolcall-time">0.${2 + (i % 4)} 秒</span></span></div></div>`;
      item.querySelector('code').textContent = f;
      list.append(item);
      const count = sum.querySelector('.ch-toolgroup-count');
      count.textContent = String(i + 1);
      count.classList.remove('is-new');
      void count.offsetWidth;
      count.classList.add('is-new');
    }, 500 + i * 650)));
    timers.push(setTimeout(() => {
      group.dataset.state = 'done';
      sum.innerHTML = '读取了 <b>6</b> 个文件';
      sum.classList.remove('ch-m-swap');
      void sum.offsetWidth;
      sum.classList.add('ch-m-swap');
      end.innerHTML = `<span class="ch-toolgroup-time ch-m-fade">2.1 秒</span>${chev}`;
      CH.announce('读取了 6 个文件');
      timers.push(setTimeout(() => { group.open = false; }, 700));
    }, 500 + files.length * 650 + 200));
  };
  group.addEventListener('ch:replay', run);
  seen(group, run);
});
