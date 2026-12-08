/* Demo: the share preflight runs each time the dialog opens; 去验证 settles the failing check. */
CH.init('#cf-share', (dlg) => {
  const list = dlg.querySelector('[data-ch-preflight]');
  dlg.addEventListener('toggle', (e) => { if (e.newState === 'open') CH.preflight(list, [true, false, true]); });
  dlg.addEventListener('click', (e) => {
    const fix = e.target.closest('[data-g-cf-fix]');
    if (!fix) return;
    const row = fix.closest('.ch-confirm-check');
    row.dataset.state = 'running';
    row.querySelector('.ch-confirm-mark').innerHTML = '';
    row.querySelector('small').textContent = '正在验证 2 条来源';
    setTimeout(() => { row.querySelector('small').textContent = '9 个来源都已验证'; CH.preflightSettle(row, true); }, CH.motionOK() ? 900 : 0);
  });
  dlg.addEventListener('close', () => { const row = list.children[1]; row.querySelector('small').textContent = '2 条来源待验证'; });
});
