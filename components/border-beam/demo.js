/* icons: check loader-circle */
/* Demo: finish the run, the beam fades out; replay starts it again. */
CH.init('[data-g-beam]', (card) => {
  const badge = card.querySelector('[data-g-beam-badge]');
  const bar = card.querySelector('.g-beam-bar');
  const btn = card.querySelector('[data-g-beam-done]');
  const set = (done) => {
    card.classList.toggle('is-done', done);
    bar.hidden = done;
    btn.textContent = done ? '再运行一次' : '完成';
    CH.setStatus(badge, done ? 'pass' : 'info', done ? '17 条全部通过' : '正在验证');
  };
  btn.addEventListener('click', () => set(!card.classList.contains('is-done')));
  card.closest('.g-stage-inner')?.addEventListener('ch:replay', () => set(false));
});
