/* Demo: a reply arrives in small pieces at a reading pace. */
/* Run fn when el is first seen; if the page is not being drawn at all (a background tab), run it anyway. */
const seen = (el, fn) => {
  let done = false;
  const go = () => { if (!done) { done = true; fn(); } };
  CH.inView(el, go);
  let drawn = false;
  requestAnimationFrame(() => { drawn = true; });
  setTimeout(() => { if (!drawn) go(); }, 1200);
};
CH.init('[data-g-streaming-live]', (el) => {
  const script = [
    ['p', '原因找到了：刷新令牌过期时，', 'refreshSession() 直接抛出异常，', '被全局错误处理当成未知错误，', '于是返回 500。'],
    ['p', '要改成规范里的样子，', '需要三处改动：'],
    ['li', '过期与吊销分开判断，', '都返回 401；'],
    ['li', '错误码统一为 ', 'AUTH_REFRESH_EXPIRED；'],
    ['li', '响应体带上“请重新登录”的说明。'],
    ['p', '改动只涉及 ', 'src/auth/refresh.ts，', '我先补测试再改实现。'],
  ];
  const s = CH.stream(el);
  let timer;
  const run = () => {
    clearTimeout(timer);
    s.reset();
    let b = 0, c = 1;
    s.block(script[0][0]);
    const tick = () => {
      const block = script[b];
      if (c < block.length) {
        s.append(block[c++]);
        timer = setTimeout(tick, 160 + Math.random() * 180);
      } else if (++b < script.length) {
        c = 1;
        s.block(script[b][0]);
        timer = setTimeout(tick, 220);
      } else { s.end(); el.dispatchEvent(new CustomEvent('ch-stream-end')); }
    };
    timer = setTimeout(tick, 300);
  };
  const bar = el.querySelector('.ch-stream-bar');
  const clock = el.querySelector('[data-g-streaming-clock]');
  let started = 0, clockTimer;
  const time = () => { clock.textContent = `思考 · ${((Date.now() - started) / 1000).toFixed(1)} 秒`; };
  const begin = () => {
    el.querySelector('.ch-stream-note')?.remove();
    bar.hidden = false;
    started = Date.now();
    clearInterval(clockTimer);
    time();
    clockTimer = setInterval(time, 160);
    run();
  };
  const finish = (note) => {
    clearInterval(clockTimer);
    bar.hidden = true;
    if (note) { const p = document.createElement('p'); p.className = 'ch-stream-note ch-m-fade'; p.textContent = note; el.append(p); }
  };
  el.addEventListener('ch-stream-end', () => finish(''));
  el.addEventListener('ch-stop', () => { clearTimeout(timer); if (el.dataset.state === 'streaming') { s.stop(); finish('✖ 已中断'); } });
  el.closest('.g-streaming-live')?.querySelector('[data-g-streaming-stop]')?.addEventListener('click', () => el.dispatchEvent(new CustomEvent('ch-stop', { bubbles: true })));
  el.addEventListener('ch:replay', begin);
  seen(el, begin);
});
