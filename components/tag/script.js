/* Removable tags: the tag folds away, focus moves to the next one, the removal is announced.
   A "ch-tag-remove" event (cancelable, detail.text) goes out first so the page can veto or persist it. */
(() => {
  const ms = (name) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) || 0;
  document.addEventListener('click', (e) => {
    const btn = e.target.closest?.('.ch-tag-remove');
    if (!btn) return;
    const tag = btn.closest('.ch-tag');
    const item = tag.closest('[role="listitem"]') || tag;
    const text = tag.querySelector('.ch-tag-text')?.textContent.trim() || tag.textContent.trim();
    const ev = new CustomEvent('ch-tag-remove', { bubbles: true, cancelable: true, detail: { text } });
    if (!tag.dispatchEvent(ev)) return;
    const list = item.parentElement;
    const buttons = [...list.querySelectorAll('.ch-tag-remove')];
    const i = buttons.indexOf(btn);
    const next = buttons[i + 1] || buttons[i - 1];
    const done = () => {
      item.remove();
      if (next) next.focus();
      CH.announce(`已移除 ${text}`);
    };
    if (!CH.motionOK()) return done();
    const css = getComputedStyle(document.documentElement);
    const w = tag.offsetWidth;
    tag.style.overflow = 'hidden';
    tag.animate(
      [{ opacity: 1, transform: 'scale(1)', width: `${w}px` },
       { opacity: 0, transform: `scale(${css.getPropertyValue('--pop-scale').trim() || 1})`, width: '0px', paddingLeft: '0px', paddingRight: '0px', marginRight: '-6px' }],
      { duration: ms('--dur-base') * 0.67, easing: css.getPropertyValue('--ease-exit').trim(), fill: 'forwards' },
    ).finished.then(done, done);
  });
})();
