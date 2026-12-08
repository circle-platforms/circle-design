/* Avatars: characters from a name, and the full name on hover where the avatar stands alone. */

/* Hover hint for elements the browser's interestfor does not cover (spans, time). Same delays as interest:
   about half a second on hover, at once on keyboard focus; leaves when the pointer and focus leave. */
CH.hoverHint ??= (trigger, hint) => {
  let timer;
  const open = () => { clearTimeout(timer); if (!hint.matches(':popover-open')) CH.showPopover(hint, trigger); };
  const close = () => { clearTimeout(timer); timer = setTimeout(() => { if (!hint.matches(':hover') && document.activeElement !== trigger && hint.matches(':popover-open')) hint.hidePopover(); }, 140); };
  trigger.addEventListener('pointerenter', () => { clearTimeout(timer); timer = setTimeout(open, 450); });
  trigger.addEventListener('pointerleave', close);
  hint.addEventListener('pointerleave', close);
  trigger.addEventListener('focus', () => { if (trigger.matches(':focus-visible')) open(); });
  trigger.addEventListener('blur', close);
  trigger.addEventListener('keydown', (e) => { if (e.key === 'Escape' && hint.matches(':popover-open')) hint.hidePopover(); });
  if (!hint.hasAttribute('role')) hint.setAttribute('role', 'tooltip');
};

/* 张三 → 张三, 欧阳娜娜 → 娜娜 (one character at 20 and 24 px); Alex Chen → AC. */
CH.initials = (name, small = false) => {
  const n = String(name || '').trim();
  if (!n) return '?';
  if (/[㐀-鿿]/.test(n)) { const chars = [...n.replace(/\s+/g, '')]; return small ? chars[0] : chars.slice(-2).join(''); }
  const words = n.split(/[\s._-]+/).filter(Boolean);
  return (words.length > 1 ? words[0][0] + words[1][0] : words[0].slice(0, small ? 1 : 2)).toUpperCase();
};

/* One character when small or overlapped in a group, where a second one would be cut off. */
const oneChar = (el) => el.matches('.ch-avatar--xs, .ch-avatar--sm, .ch-avatars > .ch-avatar');
CH.init('.ch-avatar[data-name]', (el) => {
  if (!el.textContent.trim() && !el.querySelector('img')) el.textContent = CH.initials(el.dataset.name, oneChar(el));
  const img = el.querySelector('img');
  img?.addEventListener('error', () => { img.remove(); el.textContent = CH.initials(el.dataset.name, oneChar(el)); });
});

/* Inside a group the avatar stands alone, so its name comes up on hover. */
CH.init('.ch-avatars > .ch-avatar[data-name]:not(.ch-avatar--more)', (el) => {
  if (el.hasAttribute('interestfor')) return;
  const hint = document.createElement('div');
  hint.id = CH.uid('av');
  hint.setAttribute('popover', 'hint');
  hint.className = 'ch-tooltip';
  hint.textContent = el.dataset.name;
  el.parentElement.after(hint);
  if (el.matches('a, button')) {
    if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', el.dataset.name);
    el.setAttribute('interestfor', hint.id);
    CH.wireHints(el.parentElement);
  } else {
    CH.hoverHint(el, hint);
  }
});

/* The +N list: keep aria-expanded in step with its popover (toggle does not bubble). */
document.addEventListener('toggle', (e) => {
  if (!e.target.matches?.('.ch-avatars-list')) return;
  const btn = document.querySelector(`[commandfor="${e.target.id}"]`);
  btn?.setAttribute('aria-expanded', String(e.newState === 'open'));
}, true);
