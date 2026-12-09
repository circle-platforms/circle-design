/* Demo: choosing a row puts that credential in the inspector; the content swaps, the pane stays. A revoked one has no actions. */
CH.init('[data-g-creds]', (split) => {
  const stage = split.closest('.g-stage-inner') || document;
  const body = split.querySelector('[data-g-cred-body]');
  const actions = split.querySelector('[data-g-cred-actions]');
  const rows = [...split.querySelectorAll('tr[data-g-cred]')];
  const select = (row, focus) => {
    if (row.getAttribute('aria-selected') === 'true') return;
    const c = JSON.parse(row.dataset.gCred);
    for (const r of rows) {
      const on = r === row;
      r.classList.toggle('is-selected', on);
      if (on) r.setAttribute('aria-selected', 'true'); else r.removeAttribute('aria-selected');
    }
    const values = { ...c, content: c.revoked ? '已吊销' : '已加密' };
    for (const el of stage.querySelectorAll('[data-g-cred-f]')) el.textContent = values[el.dataset.gCredF] ?? '';
    actions.hidden = !!c.revoked;
    if (CH.motionOK()) {
      body.classList.remove('is-entering');
      void body.offsetWidth;
      body.classList.add('is-entering');
    }
    if (focus) CH.announce(`凭据 ${c.name}`);
  };
  split.addEventListener('click', (e) => {
    const row = e.target.closest('tr[data-g-cred]');
    if (!row || e.target.closest('.ch-tech')) return;
    e.preventDefault();
    select(row, e.detail === 0);
  });
});
