/* Demo: apply and clear the filter panel; copy the link. */
CH.init('#po-filter', (pop) => {
  const count = document.querySelector('[data-g-po-count]');
  const out = document.querySelector('[data-g-po-out]');
  const opts = () => [...pop.querySelectorAll('[data-g-po-opt]')];
  const label = (i) => i.closest('label').textContent.trim();
  pop.querySelector('[data-g-po-apply]').addEventListener('click', () => {
    const on = opts().filter((i) => i.checked);
    if (count.textContent !== String(on.length)) { count.textContent = String(on.length); count.classList.remove('ch-m-swap'); void count.offsetWidth; count.classList.add('ch-m-swap'); }
    count.hidden = !on.length;
    out.textContent = on.length ? `筛选：${on.map(label).join('、')}` : '没有筛选，显示全部会话';
    pop.hidePopover();
  });
  pop.querySelector('[data-g-po-clear]').addEventListener('click', () => { for (const i of opts()) i.checked = false; });
});
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-g-po-copy]');
  if (!b) return;
  navigator.clipboard?.writeText(b.closest('.ch-popover').querySelector('input').value).catch(() => {});
  CH.announce('已复制链接');
  b.lastChild.textContent = '已复制';
  setTimeout(() => { b.lastChild.textContent = '复制'; }, 1500);
});
