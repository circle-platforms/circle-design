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
    row.querySelector('small').textContent = '正在确认 2 个来源';
    setTimeout(() => { row.querySelector('small').textContent = '9 个来源都可共享'; CH.preflightSettle(row, true); }, CH.motionOK() ? 900 : 0);
  });
  dlg.addEventListener('close', () => { const row = list.children[1]; row.querySelector('small').textContent = '2 个来源只在我的空间里，公共空间读不到'; });
});
