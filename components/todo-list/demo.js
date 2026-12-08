/* Demo: four tasks get done one after another. */
/* Run fn when el is first seen; if the page is not being drawn at all (a background tab), run it anyway. */
const seen = (el, fn) => {
  let done = false;
  const go = () => { if (!done) { done = true; fn(); } };
  CH.inView(el, go);
  let drawn = false;
  requestAnimationFrame(() => { drawn = true; });
  setTimeout(() => { if (!drawn) go(); }, 1200);
};
CH.init('[data-g-todo-list-live]', (box) => {
  let timers = [];
  const run = () => {
    for (const t of timers) clearTimeout(t);
    timers = [];
    const n = box.querySelectorAll('.ch-todo-item').length;
    const states = Array(n).fill('todo');
    CH.todoSet(box, states);
    for (let i = 0; i <= n; i++) timers.push(setTimeout(() => {
      for (let j = 0; j < n; j++) states[j] = j < i ? 'done' : j === i ? 'doing' : 'todo';
      CH.todoSet(box, states);
    }, 400 + i * 1300));
  };
  box.addEventListener('ch:replay', run);
  seen(box, run);
});
