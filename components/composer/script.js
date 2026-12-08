/* Composer: grows with its text, sends on Enter, turns send into stop while Circle works.
   Emits ch-send { text } and ch-stop on the composer element; the page decides what they do. */
const WORDS = { working: 'Circle 开始工作', attention: '等待回应中', plan: '已切换到计划模式' };
const growable = CSS.supports('field-sizing', 'content');

CH.init('.ch-composer', (box) => {
  const input = box.querySelector('.ch-composer-input');
  const send = box.querySelector('.ch-composer-send');
  if (!input || !send) return;

  const fit = () => {
    if (growable) return;
    input.style.setProperty('height', 'auto');
    input.style.setProperty('height', `${Math.min(input.scrollHeight, 220)}px`);
  };
  const sync = () => {
    const working = box.dataset.state === 'working';
    const empty = !input.value.trim();
    send.setAttribute('aria-label', working ? '停止' : '发送');
    send.setAttribute('aria-disabled', String(!working && empty));
  };
  const submit = () => {
    const text = input.value.trim();
    if (!text) return;
    box.dispatchEvent(new CustomEvent('ch-send', { bubbles: true, detail: { text, queued: box.dataset.state === 'working' } }));
    input.value = '';
    fit();
    sync();
  };
  const stop = () => box.dispatchEvent(new CustomEvent('ch-stop', { bubbles: true }));

  input.addEventListener('input', () => { fit(); sync(); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); submit(); }
    if (e.key === 'Escape' && box.dataset.state === 'working') { e.preventDefault(); stop(); }
  });
  send.addEventListener('click', () => {
    if (box.dataset.state === 'working' && !input.value.trim()) { stop(); return; }
    if (send.getAttribute('aria-disabled') === 'true') return;
    submit();
  });

  /* Removing an attachment: it leaves in two thirds of the entry time, then focus returns to the text. */
  box.addEventListener('click', (e) => {
    const x = e.target.closest('.ch-composer-att-x');
    if (!x) return;
    const att = x.closest('.ch-composer-att');
    const name = att.querySelector('.ch-composer-att-name')?.textContent || '附件';
    const gone = () => { att.remove(); input.focus(); };
    if (CH.motionOK()) { att.classList.add('is-leaving'); att.addEventListener('animationend', gone, { once: true }); } else gone();
    CH.announce(`已移除 ${name}`);
  });

  let last = box.dataset.state || 'idle';
  /* Several state changes in one task arrive as one record: always resync, announce only a real change. */
  new MutationObserver(() => {
    const now = box.dataset.state || 'idle';
    if (now !== last) {
      if (WORDS[now]) CH.announce(WORDS[now]);
      else if (last === 'working') CH.announce('Circle 已停下');
      last = now;
    }
    sync();
  }).observe(box, { attributeFilter: ['data-state'] });

  fit();
  sync();
});
