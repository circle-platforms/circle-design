/* The gallery's usage cards: a head folds its card and then says the limit nearest to its end; the first card's numbers
   grow with each press and start again at the reset. The words of a limit are the demo's own. */
(() => {
  const state = (pct) => (pct >= 100 ? 'over' : pct >= 80 ? 'near' : null);
  const mark = (el, value) => { if (value) el.dataset.state = value; else delete el.dataset.state; };
  const rowsOf = (card) => [...card.querySelectorAll('.ch-usage-row')].map((row) => ({
    row, name: row.querySelector('.ch-usage-name').textContent, meter: row.querySelector('.ch-meter'),
    track: row.querySelector('.ch-meter-track'), fill: row.querySelector('.ch-meter-fill'),
    word: row.querySelector('.ch-usage-pct'), reset: row.querySelector('.ch-usage-reset').textContent,
  }));
  const share = (one) => Number(one.track.getAttribute('aria-valuenow'));
  const summary = (card) => {
    const at = card.querySelector('.ch-overview-summary');
    const rows = rowsOf(card);
    if (!rows.length) return;
    if (card.querySelector('.ch-overview-head').getAttribute('aria-expanded') === 'true') { at.textContent = 'OpenCode Go'; return; }
    const near = rows.reduce((a, b) => (share(b) > share(a) ? b : a));
    const pct = share(near);
    const words = document.createElement('span');
    words.className = 'ch-num';
    words.textContent = pct >= 100 ? `${near.name}已用完` : `${near.name} ${pct}%`;
    const bar = near.meter.cloneNode(true);
    bar.className = 'ch-meter ch-meter--thin ch-usage-top';
    bar.setAttribute('aria-hidden', 'true');
    const track = bar.querySelector('.ch-meter-track');
    for (const name of [...track.getAttributeNames()]) if (name !== 'class') track.removeAttribute(name);
    at.replaceChildren(words, bar);
  };
  CH.init('[data-g-usage-head]', (head) => {
    head.addEventListener('click', () => {
      const open = head.getAttribute('aria-expanded') !== 'true';
      const card = head.closest('.ch-overview-card');
      head.setAttribute('aria-expanded', String(open));
      card.querySelector('.ch-overview-body').hidden = !open;
      if (card.querySelector('.ch-usage')) summary(card);
    });
  });
  CH.init('[data-g-usage]', (demo) => {
    const card = demo.querySelector('.ch-overview-card');
    const first = rowsOf(card).map(share);
    const show = (values) => {
      rowsOf(card).forEach((one, i) => {
        const pct = Math.min(100, values[i]);
        one.fill.style.setProperty('--v', `${pct}%`);
        one.track.setAttribute('aria-valuenow', String(pct));
        one.track.setAttribute('aria-valuetext', `${pct >= 100 ? '已用完' : `已用 ${pct}%`}，${one.reset}`);
        one.word.textContent = pct >= 100 ? '已用完' : `${pct}%`;
        mark(one.row, state(pct));
        mark(one.meter, state(pct));
      });
      summary(card);
    };
    demo.querySelector('[data-g-usage-more]').addEventListener('click', () => {
      const now = rowsOf(card).map(share);
      show([now[0] + 23, now[1] + 9, now[2] + 5]);
    });
    demo.querySelector('[data-g-usage-reset]').addEventListener('click', () => {
      const now = rowsOf(card).map(share);
      show([0, now[1], now[2]]);
    });
    demo.addEventListener('ch:replay', () => show(first));
  });
})();
