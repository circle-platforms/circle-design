/* icons: clock x */
/* Waiting. An element with data-since counts the seconds since then ("-42" means 42 seconds ago, "manual" waits for
   CH.waitStart). After data-after seconds (default 10) the words switch from data-doing ("正在判定") to data-waiting
   ("等待判定中") with a blur crossfade, the clock replaces the spinner, and the elapsed time and the cancel button
   appear. The elapsed time rolls digit by digit each second (CH.roll). data-who="user" marks waiting on a member, in
   the warning colour; data-mark="keep" keeps an authored mark (the Hub orbit). */
(() => {
  CH.waitText = (sec) => {
    if (sec < 60) return `已等 ${sec} 秒`;
    const m = Math.floor(sec / 60), s = sec % 60;
    if (m < 60) return `已等 ${m} 分 ${s} 秒`;
    return `已等 ${Math.floor(m / 60)} 小时 ${m % 60} 分`;
  };
  const units = (sec) => (sec < 60 ? [[sec, '秒']] : sec < 3600 ? [[Math.floor(sec / 60), '分'], [sec % 60, '秒']] : [[Math.floor(sec / 3600), '小时'], [Math.floor(sec / 60) % 60, '分']]);
  const swapIn = (node) => { node.classList.remove('ch-m-swap'); void node.offsetWidth; node.classList.add('ch-m-swap'); };

  /* The elapsed time: readers get the plain sentence, eyes get digits that roll. */
  const setElapsed = (el, sec) => {
    const text = CH.waitText(sec);
    if (typeof CH.roll !== 'function') { el.textContent = text; return; }
    const u = units(sec);
    const shape = u.map((x) => x[1]).join('');
    if (el.dataset.shape !== shape) {
      const rebuilt = !!el.dataset.shape;
      el.dataset.shape = shape;
      el.innerHTML = `<span class="ch-visually-hidden"></span><span class="ch-wait-roll" aria-hidden="true">已等 ${u.map(([, unit]) => `<span class="ch-wait-n"></span> ${unit}`).join(' ')}</span>`;
      if (rebuilt) swapIn(el.querySelector('.ch-wait-roll'));
    }
    el.querySelector('.ch-visually-hidden').textContent = text;
    el.querySelectorAll('.ch-wait-n').forEach((n, i) => CH.roll(n, u[i][0], { format: 'raw' }));
  };

  const mark = (el, html, force) => {
    if (el.dataset.mark === 'keep' && !force) return;
    const m = el.querySelector('.ch-wait-mark');
    if (m) m.innerHTML = html;
  };

  CH.waitStart = (el, since = Date.now()) => {
    clearInterval(el._chWait);
    el.dataset.since = String(since);
    const after = Number(el.dataset.after ?? 10);
    const text = el.querySelector('.ch-wait-text');
    const elapsed = el.querySelector('.ch-wait-elapsed');
    const cancel = el.querySelector('.ch-wait-cancel');
    el.dataset.state = 'doing';
    if (el.dataset.doing) text.textContent = el.dataset.doing;
    mark(el, '<span class="ch-spinner ch-spinner--sm" aria-hidden="true"></span>');
    if (elapsed) { elapsed.hidden = true; delete elapsed.dataset.shape; }
    if (cancel) cancel.hidden = true;
    let first = true;
    const step = () => {
      if (!el.isConnected) { clearInterval(el._chWait); return; }
      const sec = Math.max(0, Math.floor((Date.now() - since) / 1000));
      if (sec >= after && el.dataset.state === 'doing') {
        el.dataset.state = el.dataset.who === 'user' ? 'waiting-user' : 'waiting';
        if (el.dataset.waiting) text.textContent = el.dataset.waiting;
        mark(el, CH.icon('clock', 14));
        if (elapsed) elapsed.hidden = false;
        if (cancel) cancel.hidden = false;
        if (!first) {
          swapIn(text);
          if (elapsed) swapIn(elapsed);
          CH.announce(text.textContent);
        }
      }
      if (elapsed && !elapsed.hidden) setElapsed(elapsed, sec);
      first = false;
    };
    step();
    el._chWait = setInterval(step, 1000);
  };

  CH.waitCancel = (el) => {
    clearInterval(el._chWait);
    el.dataset.state = 'cancelled';
    const text = el.querySelector('.ch-wait-text');
    text.textContent = el.dataset.cancelled || '已取消';
    swapIn(text);
    mark(el, CH.icon('x', 14), true);
    const cancel = el.querySelector('.ch-wait-cancel');
    if (cancel) cancel.hidden = true;
    CH.announce(text.textContent);
    el.dispatchEvent(new CustomEvent('ch-cancel', { bubbles: true }));
  };

  CH.init('.ch-wait[data-since]', (el) => {
    el.querySelector('.ch-wait-cancel')?.addEventListener('click', () => CH.waitCancel(el));
    const raw = el.dataset.since;
    if (raw === 'manual') return;
    CH.waitStart(el, raw.startsWith('-') ? Date.now() + Number(raw) * 1000 : Number(raw) || Date.now());
  });
})();
