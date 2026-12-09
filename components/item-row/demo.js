/* Demo: the submission now covers the item; the next result delivers it and the row changes in place. */
CH.init('[data-g-item-live]', (list) => {
  const before = list.innerHTML;
  let timers = [];
  const later = (ms, fn) => timers.push(setTimeout(fn, ms));
  const swap = (el, text) => { el.innerHTML = ''; const s = document.createElement('span'); s.className = 'ch-m-swap'; s.textContent = text; el.append(s); };
  const start = () => {
    for (const t of timers) clearTimeout(t);
    timers = [];
    list.innerHTML = before;
    CH.scan(list);
    const row = list.querySelector('.ch-item');
    const cells = [...row.querySelectorAll('.ch-item-cell')];
    later(1200, () => row.querySelector('.ch-item-why')?.classList.add('g-item-out'));
    later(1500, () => {
      row.querySelector('.ch-item-why')?.remove();
      row.dataset.state = 'accepted';
      row.querySelector('.ch-item-state').innerHTML = '<span class="ch-dot ch-m-blip" aria-hidden="true"></span><span class="ch-m-swap">已交付</span>';
    });
    [['✓ 引用校验：通过', 4], ['✓ 沙箱复验：通过', 2]].forEach(([text, n], i) => later(1800 + i * 260, () => {
      const cell = cells[i];
      const [pass, other] = cell.querySelectorAll('.ch-item-bar > span');
      pass.style.setProperty('--n', String(n));
      other.style.setProperty('--n', '0');
      cell.dataset.kind = 'pass';
      swap(cell.querySelector('.ch-item-text'), text);
      if (i === 1) CH.announce('1 个条目已交付');
    }));
  };
  list.addEventListener('ch:replay', start);
  CH.inView(list, start);
});
