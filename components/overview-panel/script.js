/* The overview column: small helpers that scenes and live updates use to change a card in place. */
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
})();
