/* Permission requests: three choices, digits 1–3 as shortcuts for the newest visible request while the person
   is not typing. Choosing folds the request into one line and emits ch-answer { choice }. */
const LABEL = { allowed: '已允许一次', always: '已总是允许', denied: '已拒绝' };
const visible = new Set();
const io = new IntersectionObserver((entries) => { for (const e of entries) e.isIntersecting ? visible.add(e.target) : visible.delete(e.target); });

const answer = (req, choice) => {
  if (req.dataset.state) return;
  req.dataset.state = choice;
  const word = req.querySelector('[data-ch-request-word]');
  if (word) word.textContent = LABEL[choice];
  req.dispatchEvent(new CustomEvent('ch-answer', { bubbles: true, detail: { choice } }));
  CH.announce(`${LABEL[choice]}`);
};

CH.init('.ch-request', (req) => {
  io.observe(req);
  req.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ch-request]');
    if (b) answer(req, b.dataset.chRequest);
  });
});

document.addEventListener('keydown', (e) => {
  if (!['1', '2', '3'].includes(e.key) || e.metaKey || e.ctrlKey || e.altKey) return;
  const t = e.target;
  if (t.closest?.('input, textarea, select, [contenteditable="true"]') && (t.value ?? t.textContent).length) return;
  const open = [...document.querySelectorAll('.ch-request:not([data-state])')].filter((r) => visible.has(r));
  const req = open[open.length - 1];
  if (!req) return;
  const btn = req.querySelector(`[data-ch-key="${e.key}"]`);
  if (!btn) return;
  e.preventDefault();
  btn.click();
});
