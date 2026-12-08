/* Demo: an entry is verified by someone else while the list is open. */
CH.init('[data-g-entry-live]', (box) => {
  const row = box.querySelector('[data-g-entry-target]');
  const state = box.querySelector('[data-g-entry-state]');
  const who = box.querySelector('[data-g-entry-who]');
  const time = row.querySelector('.ch-entry-time');
  const before = [state.outerHTML, who.textContent, time.textContent];
  const reset = () => {
    const s = row.querySelector('[data-g-entry-state]');
    s.outerHTML = before[0];
    row.querySelector('[data-g-entry-who]').textContent = before[1];
    time.textContent = before[2];
    row.classList.remove('ch-m-flash');
  };
  box.querySelector('[data-g-entry-go]').addEventListener('click', () => {
    const s = row.querySelector('[data-g-entry-state]');
    s.className = 'ch-entry-state ch-entry-state--pass';
    s.innerHTML = '<span class="ch-dot ch-m-blip"></span><span class="ch-entry-swap ch-m-swap">已验证</span>';
    const w = row.querySelector('[data-g-entry-who]');
    w.innerHTML = '<span class="ch-entry-swap ch-m-swap">张三 · Circle · 刚刚验证</span>';
    time.textContent = '10:26';
    CH.flashEntry(row);
    CH.announce('1 条已验证');
  });
  document.addEventListener('ch:replay', (e) => { if (e.target.contains(box)) reset(); });
});
