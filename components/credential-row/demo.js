/* Demo: revoking keeps the row, steps it back and says who did it. */
CH.init('[data-g-creds]', (list) => {
  const before = list.innerHTML;
  const wire = () => {
    for (const ok of list.querySelectorAll('[data-g-cred-revoke]')) {
      ok.addEventListener('click', () => {
        const pop = ok.closest('[popover]');
        const row = ok.closest('.ch-cred');
        ok.setAttribute('aria-busy', 'true');
        setTimeout(() => {
          pop.hidePopover();
          row.dataset.state = 'revoked';
          row.querySelector('.ch-cred-actions').innerHTML = '<span class="ch-cred-revoked ch-m-swap">已收回 · 张三 · 刚刚</span>';
          row.classList.remove('ch-m-flash');
          void row.offsetWidth;
          row.classList.add('ch-m-flash');
          CH.announce('已收回');
          (row.nextElementSibling?.querySelector('button') || row.previousElementSibling?.querySelector('button'))?.focus();
        }, 600);
      });
    }
  };
  wire();
  document.addEventListener('ch:replay', (e) => {
    if (!e.target.contains(list)) return;
    for (const p of list.querySelectorAll('[popover]')) if (p.matches(':popover-open')) p.hidePopover();
    list.innerHTML = before;
    wire();
  });
});
