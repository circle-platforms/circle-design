/* Results matrix: one tab stop for the whole grid; arrows move between cells, Home / End along the row.
   The row and column of the pointed or focused cell light up so the item and the check can be read off. */
CH.init('.ch-matrix', (table) => {
  const rows = () => [...table.tBodies[0]?.rows || []];
  const cellsOf = (tr) => [...tr.querySelectorAll(':scope > .ch-matrix-cell')];
  const colHeads = [...table.querySelectorAll('thead .ch-matrix-col')];
  const all = () => rows().flatMap(cellsOf);
  const pos = (cell) => { const tr = cell.parentElement; return [rows().indexOf(tr), cellsOf(tr).indexOf(cell)]; };
  let hot = null;
  const light = (cell) => {
    if (hot === cell) return;
    for (const el of table.querySelectorAll('.is-hot')) el.classList.remove('is-hot');
    hot = cell;
    if (!cell) return;
    const [r, c] = pos(cell);
    rows()[r].classList.add('is-hot');
    colHeads[c]?.classList.add('is-hot');
    for (const tr of rows()) cellsOf(tr)[c]?.classList.add('is-hot');
  };
  /* First sight: the squares light up from the top-left corner, a diagonal at a time. */
  if (CH.motionOK()) {
    rows().forEach((tr, r) => cellsOf(tr).forEach((cell, c) => cell.style.setProperty('--i', r + c)));
    table.classList.add('is-armed');
    CH.inView(table, () => table.classList.add('is-seen'), { threshold: 0.15 });
  }
  const first = all()[0];
  for (const cell of all()) cell.tabIndex = cell === first ? 0 : -1;
  const move = (cell) => {
    if (!cell) return;
    for (const c of all()) c.tabIndex = -1;
    cell.tabIndex = 0;
    cell.focus();
  };
  table.addEventListener('keydown', (e) => {
    const cell = e.target.closest?.('.ch-matrix-cell');
    if (!cell) return;
    const [r, c] = pos(cell);
    const R = rows();
    let next = null;
    if (e.key === 'ArrowRight') next = cellsOf(R[r])[c + 1];
    else if (e.key === 'ArrowLeft') next = cellsOf(R[r])[c - 1];
    else if (e.key === 'ArrowDown') next = R[r + 1] && cellsOf(R[r + 1])[c];
    else if (e.key === 'ArrowUp') next = R[r - 1] && cellsOf(R[r - 1])[c];
    else if (e.key === 'Home') next = cellsOf(R[r])[0];
    else if (e.key === 'End') { const cs = cellsOf(R[r]); next = cs[cs.length - 1]; }
    else return;
    e.preventDefault();
    move(next);
  });
  table.addEventListener('pointerover', (e) => light(e.target.closest?.('.ch-matrix-cell') || null));
  table.addEventListener('pointerleave', () => { if (!table.contains(document.activeElement)) light(null); });
  table.addEventListener('focusin', (e) => light(e.target.closest?.('.ch-matrix-cell') || null));
  table.addEventListener('focusout', (e) => { if (!table.contains(e.relatedTarget)) light(null); });
});
