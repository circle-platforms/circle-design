/* CH.live(el, { state, time }): set a live indicator's state and the time of the last update.
   States: live · paused · reconnecting · offline. The button pauses, resumes or retries and reports a ch-change event. */
(() => {
  const WORDS = { live: '实时更新', paused: '已暂停', reconnecting: '连接中断，正在重新连接', offline: '无法重连' };
  const BUTTON = { live: ['暂停', '暂停实时更新'], paused: ['继续', '继续实时更新'], offline: ['重试', '重新连接'] };
  const ANNOUNCE = { paused: '已暂停实时更新', live: '已恢复实时更新', reconnecting: '连接中断，正在重新连接', offline: '无法重连' };
  /* While the connection is down the time says how old the page's data is. */
  const SEP = { reconnecting: '· 数据截至' };

  const swap = (el) => { el.classList.remove('ch-m-swap'); void el.offsetWidth; el.classList.add('ch-m-swap'); };

  CH.live = (el, { state, time } = {}) => {
    const prev = el.dataset.state;
    if (state && state !== prev) {
      el.dataset.state = state;
      const word = el.querySelector('.ch-live-word');
      word.textContent = WORDS[state];
      if (prev) swap(word);
      const sep = el.querySelector('.ch-live-sep');
      const stamp = el.querySelector('.ch-live-time');
      if (sep) { sep.hidden = false; sep.textContent = SEP[state] || '· 截至'; }
      if (stamp) stamp.hidden = false;
      const btn = el.querySelector('.ch-live-btn');
      if (btn) {
        btn.hidden = !BUTTON[state];
        if (BUTTON[state]) { btn.textContent = BUTTON[state][0]; btn.setAttribute('aria-label', BUTTON[state][1]); }
      }
      if (prev) CH.announce(ANNOUNCE[state]);
    }
    if (time) {
      const stamp = el.querySelector('.ch-live-time');
      if (stamp && stamp.textContent !== time) {
        stamp.textContent = time;
        swap(stamp);
        const dot = el.querySelector('.ch-live-dot');
        dot.classList.remove('is-blip');
        void dot.offsetWidth;
        dot.classList.add('is-blip');
      }
    }
  };

  CH.init('.ch-live', (el) => {
    el.querySelector('.ch-live-btn')?.addEventListener('click', () => {
      const next = el.dataset.state === 'live' ? 'paused' : el.dataset.state === 'offline' ? 'reconnecting' : 'live';
      CH.live(el, { state: next });
      el.dispatchEvent(new CustomEvent('ch-change', { bubbles: true, detail: { state: next } }));
    });
  });
})();
