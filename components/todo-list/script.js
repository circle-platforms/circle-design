/* Task list: CH.todoSet(list, states) applies 'done' | 'doing' | 'todo' per item, draws new checks, keeps the
   count and the segmented bar in step. The fold toggle opens a finished list again. */
CH.todoSet = (box, states) => {
  const items = [...box.querySelectorAll('.ch-todo-item')];
  const segs = [...box.querySelectorAll('.ch-todo-bar > i')];
  items.forEach((it, i) => {
    const st = states[i] || 'todo';
    const was = it.classList.contains('is-done');
    it.classList.toggle('is-done', st === 'done');
    it.classList.toggle('is-doing', st === 'doing');
    it.classList.toggle('is-new', st === 'done' && !was);
    const label = it.querySelector('.ch-visually-hidden');
    if (label) label.textContent = st === 'done' ? '已完成：' : st === 'doing' ? '正在进行：' : '未开始：';
    if (st === 'done' && !was) CH.announce(`已完成：${it.querySelector('.ch-todo-text').textContent}`);
    if (segs[i]) { segs[i].classList.toggle('is-done', st === 'done'); segs[i].classList.toggle('is-doing', st === 'doing'); }
  });
  const done = states.filter((s) => s === 'done').length;
  const count = box.querySelector('.ch-todo-count');
  if (count) {
    count.textContent = `${done} / ${items.length}`;
    count.classList.remove('is-new');
    void count.offsetWidth;
    count.classList.add('is-new');
  }
};

CH.init('.ch-todo', (box) => {
  const toggle = box.querySelector('.ch-todo-toggle');
  toggle?.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'false';
    toggle.setAttribute('aria-expanded', String(!open));
    toggle.setAttribute('aria-label', open ? '展开清单' : '收起清单');
    box.classList.toggle('is-collapsed', open);
  });
});
