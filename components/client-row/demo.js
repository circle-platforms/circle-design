/* Demo: choosing a row puts that client in the inspector; the content swaps, the pane stays. In 设置 › 我的客户端 the row's
   “断开” points at the matching button below. */
CH.init('[data-g-clientrows]', (split) => {
  const stage = split.closest('.g-stage-inner') || split.parentElement;
  const body = split.querySelector('[data-g-clientrow-body]');
  const rows = [...split.querySelectorAll('tr[data-g-clientrow]')];
  const select = (row, focus) => {
    if (row.getAttribute('aria-selected') === 'true') return;
    const c = JSON.parse(row.dataset.gClientrow);
    for (const r of rows) {
      const on = r === row;
      r.classList.toggle('is-selected', on);
      if (on) r.setAttribute('aria-selected', 'true'); else r.removeAttribute('aria-selected');
    }
    const values = { ...c, ver: c.ver || '未报告', used: c.used || '未记录', reported: c.reported || '未报告' };
    for (const el of stage.querySelectorAll('[data-g-clientrow-f]')) el.textContent = values[el.dataset.gClientrowF] ?? '';
    const client = split.querySelector('[data-g-clientrow-client]');
    if (client) client.hidden = !c.client;
    if (CH.motionOK()) {
      body.classList.remove('is-entering');
      void body.offsetWidth;
      body.classList.add('is-entering');
    }
    if (focus) CH.announce(`客户端 ${c.name}`);
  };
  split.addEventListener('click', (e) => {
    const row = e.target.closest('tr[data-g-clientrow]');
    if (!row || e.target.closest('[interestfor]')) return;
    e.preventDefault();
    select(row, e.detail === 0);
  });
});

CH.init('[data-g-clientrow-mine]', (card) => {
  const targets = [...card.querySelectorAll('[data-g-clientrow-off]')];
  card.addEventListener('click', (e) => {
    const go = e.target.closest('[data-g-clientrow-go]');
    if (!go) return;
    const target = targets[Number(go.dataset.gClientrowGo)];
    if (!target) return;
    target.classList.remove('ch-m-flash');
    void target.offsetWidth;
    target.classList.add('ch-m-flash');
    target.focus();
  });
});
