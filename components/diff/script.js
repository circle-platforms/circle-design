/* Diffs: a gap button opens the unchanged lines it stands for, in place. */
CH.init('.ch-diff', (diff) => {
  diff.addEventListener('click', (e) => {
    const gap = e.target.closest('.ch-diff-gap');
    if (!gap) return;
    const fold = gap.nextElementSibling;
    if (!fold?.matches('.ch-diff-fold')) return;
    fold.hidden = false;
    fold.classList.add('is-open', 'ch-m-stagger');
    const n = fold.querySelectorAll('.ch-diff-row').length;
    gap.remove();
    diff.querySelector('.ch-diff-body')?.focus({ preventScroll: true });
    CH.announce(`已展开 ${n} 行未改动`);
  });
});
