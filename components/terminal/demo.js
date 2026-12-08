/* Demo: test output arrives line by line, then the command exits. */
/* Run fn when el is first seen; if the page is not being drawn at all (a background tab), run it anyway. */
const seen = (el, fn) => {
  let done = false;
  const go = () => { if (!done) { done = true; fn(); } };
  CH.inView(el, go);
  let drawn = false;
  requestAnimationFrame(() => { drawn = true; });
  setTimeout(() => { if (!drawn) go(); }, 1200);
};
CH.init('[data-g-terminal-live]', (term) => {
  const out = term.querySelector('[data-g-terminal-out]');
  const state = term.querySelector('[data-g-terminal-state]');
  const time = term.querySelector('[data-g-terminal-time]');
  const lines = [
    ['ch-term-dim', '> circle-auth@2.4.0 test'],
    ['ch-term-dim', '> node --test tests/auth'],
    ['', ''],
    ['ok', '登录成功后返回令牌 (38 ms)'],
    ['ok', '会话过期时返回 401 (12 ms)'],
    ['ok', '刷新令牌过期后要求重新登录 (9 ms)'],
    ['ok', '刷新令牌被吊销时返回 401 (11 ms)'],
    ['ok', '格式错误的令牌返回 400 (6 ms)'],
    ['', ''],
    ['ch-term-hi', '共 5 项 · 通过 5 · 失败 0'],
  ];
  let timers = [];
  const line = ([cls, text]) => {
    const el = document.createElement('span');
    el.className = 'ch-term-line is-new';
    if (cls === 'ok') { const m = document.createElement('span'); m.className = 'ch-term-ok'; m.textContent = '✔ '; el.append(m, text); }
    else if (cls) { const m = document.createElement('span'); m.className = cls; m.textContent = text; el.append(m); }
    else el.textContent = ' ';
    return el;
  };
  const run = () => {
    for (const t of timers) clearTimeout(t);
    timers = [];
    out.replaceChildren();
    const caret = document.createElement('span');
    caret.className = 'ch-term-caret';
    caret.setAttribute('aria-hidden', 'true');
    out.append(caret);
    term.dataset.state = 'running';
    state.innerHTML = '<span class="ch-term-spin" aria-hidden="true"></span>运行中';
    time.textContent = '';
    lines.forEach((l, i) => timers.push(setTimeout(() => caret.before(line(l)), 300 + i * 380)));
    timers.push(setTimeout(() => {
      term.dataset.state = 'done';
      state.textContent = '退出码 0';
      state.classList.add('ch-m-fade');
      time.textContent = '4.2 秒';
      CH.announce('退出码 0');
    }, 300 + lines.length * 380 + 300));
  };
  term.addEventListener('ch:replay', run);
  seen(term, run);
});
