/* Demo: a conflicted entry is resolved in the workbench; the row changes in place. */
CH.init('[data-g-entry-live]', (box) => {
  const row = box.querySelector('[data-g-entry-target]');
  const before = [row.querySelector('[data-g-entry-state]').outerHTML, row.querySelector('[data-g-entry-mark]').innerHTML];
  const reset = () => {
    row.querySelector('[data-g-entry-state]').outerHTML = before[0];
    row.querySelector('[data-g-entry-mark]').innerHTML = before[1];
    row.classList.remove('ch-m-flash');
  };
  box.querySelector('[data-g-entry-go]').addEventListener('click', () => {
    const s = row.querySelector('[data-g-entry-state]');
    s.className = 'ch-entry-state ch-entry-state--pass';
    s.innerHTML = '<span class="ch-dot ch-m-blip"></span><span class="ch-entry-swap ch-m-swap">已验证</span>';
    row.querySelector('[data-g-entry-mark]').innerHTML = '<span class="ch-dot ch-dot--pass ch-m-blip"></span>';
    CH.flashEntry(row);
    CH.announce('已处理冲突');
  });
  document.addEventListener('ch:replay', (e) => { if (e.target.contains(box)) reset(); });
});
