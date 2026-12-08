/* Demo: report what the form dialog returned. */
CH.init('#dlg-new', (dlg) => {
  const out = document.querySelector('[data-g-dialog-out]');
  dlg.addEventListener('close', () => {
    if (dlg.returnValue === 'create') out.textContent = `已新建：${dlg.querySelector('input').value || '未命名'}`;
    dlg.returnValue = '';
    dlg.querySelector('form').reset();
  });
});
