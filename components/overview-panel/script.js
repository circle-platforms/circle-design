/* The overview column: tab selection, and small helpers that scenes and live updates use to change a card in place. */
(() => {
  const swapText = (el, text) => {
    if (!el || el.textContent === text) return;
    el.textContent = text;
    el.classList.remove('ch-m-swap');
    void el.offsetWidth;
    el.classList.add('ch-m-swap');
  };
  const blip = (dot) => { dot.classList.remove('is-blip'); void dot.offsetWidth; dot.classList.add('is-blip'); };
  const setDot = (dot, state) => {
    if (!dot || (dot.dataset.state || '') === (state || '')) return;
    if (state) dot.dataset.state = state; else delete dot.dataset.state;
    if (state === 'run' || state === 'done' || state === 'fail') blip(dot);
  };

  CH.overview = {
    swapText,
    /* Steps of a plan in the 进行中 card: rows before i are done, row i is current, the summary reads 计划 i/n. */
    steps(card, i) {
      if (!card) return;
      const rows = [...card.querySelectorAll('[data-ov-step]')];
      rows.forEach((row, k) => {
        setDot(row.querySelector('.ch-overview-dot'), k < i ? 'done' : k === i ? 'run' : '');
        row.classList.toggle('is-done', k < i);
        const tag = row.querySelector('.ch-overview-tag');
        if (tag) tag.hidden = k !== i;
      });
      swapText(card.querySelector('[data-ov-summary]'), `计划 ${Math.min(i, rows.length)}/${rows.length}`);
    },
    /* Append a row (HTML) to a card's body; it rises in. */
    add(card, html) {
      const body = card?.querySelector('.ch-overview-body');
      if (!body) return null;
      const t = document.createElement('template');
      t.innerHTML = html.trim();
      const row = t.content.firstElementChild;
      if (CH.motionOK()) row.classList.add('is-new');
      const more = body.querySelector(':scope > .ch-overview-more');
      more ? more.before(row) : body.append(row);
      CH.scan(row);
      return row;
    },
    /* A row's state: its dot and the word at its end. tone: '' | 'wait' | 'fail'. */
    state(row, state, word, tone = '') {
      if (!row) return;
      setDot(row.querySelector('.ch-overview-dot'), state);
      const end = row.querySelector('.ch-overview-end');
      if (end) {
        end.classList.toggle('is-wait', tone === 'wait');
        end.classList.toggle('is-fail', tone === 'fail');
        let w = end.querySelector('[data-ov-word]');
        if (!w) { w = document.createElement('span'); w.dataset.ovWord = ''; end.prepend(w); }
        swapText(w, word);
      }
      row.classList.toggle('is-done', state === 'done');
    },
  };

  /* Tabs: one selected at a time, arrow keys move between them; the page decides what each shows. */
  CH.init('.ch-overview-tabs', (bar) => {
    const tabs = () => [...bar.querySelectorAll('.ch-overview-tab')];
    const select = (tab, focus) => {
      for (const t of tabs()) { const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; }
      if (focus) tab.focus();
      bar.dispatchEvent(new CustomEvent('ch-change', { bubbles: true, detail: { value: tab.dataset.value } }));
    };
    bar.addEventListener('click', (e) => { const t = e.target.closest('.ch-overview-tab'); if (t) select(t, false); });
    bar.addEventListener('keydown', (e) => {
      const list = tabs(), i = list.indexOf(document.activeElement);
      if (i < 0) return;
      const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: list.length - 1 }[e.key];
      if (n === undefined) return;
      e.preventDefault();
      select(list[(n + list.length) % list.length], true);
    });
    for (const t of tabs()) t.tabIndex = t.getAttribute('aria-selected') === 'true' ? 0 : -1;
  });
})();
