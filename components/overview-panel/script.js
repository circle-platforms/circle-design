/* The overview column: the drawer buttons, and small helpers that scenes and live updates use to change a card in place. */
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
    /* Steps of a plan in the 进行中 card: rows before i are done (a check), row i is current (the blue dot), the rest
       are rings; the summary's “计划 i/n” follows. The “计划” word stays on the first row shown, as the product has it. */
    steps(card, i) {
      if (!card) return;
      const rows = [...card.querySelectorAll('[data-ov-step]')];
      rows.forEach((row, k) => {
        setDot(row.querySelector('.ch-overview-dot'), k === i ? 'run' : '');
        row.classList.toggle('is-done', k < i);
      });
      const sum = card.querySelector('[data-ov-summary]');
      if (sum) {
        const plan = `计划 ${Math.min(i, rows.length)}/${rows.length}`;
        swapText(sum, /计划 \d+\/\d+/.test(sum.textContent) ? sum.textContent.replace(/计划 \d+\/\d+/, plan) : plan);
      }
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

  /* The drawer buttons: “概览” switches the overview column on and off; each other button opens its mode in the
     drawer and closes it when pressed again, one mode at a time. ← → move between the buttons. */
  CH.init('.ch-overview-tabs', (bar) => {
    const tabs = () => [...bar.querySelectorAll('.ch-overview-tab')];
    const press = (tab) => {
      const value = tab.dataset.value;
      let on;
      if (value === 'overview') {
        on = tab.getAttribute('aria-pressed') !== 'true';
        tab.setAttribute('aria-pressed', String(on));
      } else {
        on = tab.getAttribute('aria-pressed') !== 'true';
        for (const t of tabs()) if (t.dataset.value !== 'overview') t.setAttribute('aria-pressed', String(t === tab && on));
      }
      bar.dispatchEvent(new CustomEvent('ch-change', { bubbles: true, detail: { value, pressed: on } }));
    };
    const rove = (tab) => { for (const t of tabs()) t.tabIndex = t === tab ? 0 : -1; };
    bar.addEventListener('click', (e) => { const t = e.target.closest('.ch-overview-tab'); if (t) { rove(t); press(t); } });
    bar.addEventListener('keydown', (e) => {
      const list = tabs(), i = list.indexOf(document.activeElement);
      if (i < 0) return;
      const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: list.length - 1 }[e.key];
      if (n === undefined) return;
      e.preventDefault();
      const next = list[(n + list.length) % list.length];
      rove(next);
      next.focus();
    });
    const start = tabs().find((t) => t.getAttribute('aria-pressed') === 'true') || tabs()[0];
    if (start) rove(start);
  });
})();
