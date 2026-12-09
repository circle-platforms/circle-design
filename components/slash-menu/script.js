/* Completions in the message box, as the workbench has them: "/" commands while the whole message is one slash
   word, "@" files while the message ends in an @ word. One list right above the box, as wide as it; focus stays
   in the box, the highlighted option travels through aria-activedescendant. The mention picker uses this too. */
(() => {
  const LIMIT = 7;

  /* Wrap the first match of the query in <mark>; the rest of the label stays text. */
  const mark = (el, query, caseSensitive) => {
    const text = el.dataset.text ?? (el.dataset.text = el.textContent);
    const i = !query ? -1 : caseSensitive ? text.indexOf(query) : text.toLowerCase().indexOf(query.toLowerCase());
    if (i < 0) { el.textContent = text; return; }
    el.replaceChildren(text.slice(0, i), Object.assign(document.createElement('mark'), { textContent: text.slice(i, i + query.length) }), text.slice(i + query.length));
  };

  /* token(value) → { query } or null: whether the list is open for this message.
     matches(option, query) → whether the option stays. replace(value, option) → the message after choosing it.
     sendOnEnter: Enter fills the option in and sends the message (commands); Tab and a click only fill it in. */
  CH.autocomplete = (ta, list, { token, matches, replace, caseSensitive = false, sendOnEnter = false }) => {
    const anchor = (ta.dataset.chAnchor && document.getElementById(ta.dataset.chAnchor)) || ta.parentElement;
    const glide = CH.glide ? CH.glide(list) : null;
    let dismissed = false;
    let active = null;
    if (!list.id) list.id = CH.uid('ac');
    list.setAttribute('role', 'listbox');
    list.dataset.placement ||= 'top-start';
    ta.setAttribute('aria-controls', list.id);
    ta.setAttribute('aria-autocomplete', 'list');

    const isOpen = () => list.matches(':popover-open');
    const options = () => [...list.querySelectorAll('[role="option"]')].filter((o) => !o.hidden);
    const setActive = (opt, { scroll = true } = {}) => {
      active?.classList.remove('is-active');
      active = opt || null;
      if (!active) { ta.removeAttribute('aria-activedescendant'); glide?.hide(); return; }
      if (!active.id) active.id = CH.uid('opt');
      active.classList.add('is-active');
      ta.setAttribute('aria-activedescendant', active.id);
      if (scroll) active.scrollIntoView({ block: 'nearest' });
      glide?.to(active);
    };
    const move = (step) => {
      const all = options();
      if (!all.length) return;
      const i = all.indexOf(active);
      setActive(all[(i + step + all.length) % all.length]);
    };
    const close = () => { setActive(null); if (isOpen()) list.hidePopover(); };

    /* Keep the options that match, at most seven, in their order. */
    const filter = (query) => {
      let n = 0;
      for (const o of list.querySelectorAll('[role="option"]')) {
        const hit = n < LIMIT && matches(o, query);
        o.hidden = !hit;
        const label = o.querySelector('.ch-menu-label');
        if (label) mark(label, hit ? query : '', caseSensitive);
        if (hit) n++;
      }
      return n;
    };

    const update = () => {
      const t = token(ta.value);
      if (!t || dismissed || document.activeElement !== ta) return close();
      if (!filter(t.query)) return close();
      if (!isOpen()) {
        if (!CH.anchorSupported) list.style.setProperty('width', `${anchor.offsetWidth}px`);
        CH.showPopover(list, anchor);
      } else if (!CH.anchorSupported) CH.place(anchor, list, { placement: list.dataset.placement, gap: 7 });
      setActive(options()[0], { scroll: false });
    };

    const pick = (opt, viaEnter) => {
      const value = replace(ta.value, opt);
      ta.value = value;
      ta.setSelectionRange(value.length, value.length);
      ta.focus();
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      ta.dispatchEvent(new CustomEvent('ch-select', { bubbles: true, detail: { value: opt.dataset.value, option: opt, text: value, send: !!(viaEnter && sendOnEnter) } }));
    };

    ta.addEventListener('input', () => { dismissed = false; update(); });
    ta.addEventListener('focus', update);
    ta.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== ta) close(); }, 0));
    ta.addEventListener('keydown', (e) => {
      if (e.isComposing || !isOpen() || !active) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); move(e.key === 'ArrowDown' ? 1 : -1); }
      else if (e.key === 'Tab' || (e.key === 'Enter' && !e.shiftKey)) { e.preventDefault(); pick(active, e.key === 'Enter'); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); dismissed = true; close(); }
    });
    // The pointer highlights; a press chooses without taking focus from the box.
    list.addEventListener('pointermove', (e) => { const o = e.target.closest('[role="option"]'); if (o && o !== active && !o.hidden) setActive(o, { scroll: false }); });
    list.addEventListener('mousedown', (e) => { if (e.target.closest('[role="option"]')) e.preventDefault(); });
    list.addEventListener('click', (e) => { const o = e.target.closest('[role="option"]'); if (o && !o.hidden) pick(o, false); });
    return { close, update };
  };

  /* Commands: the whole message starts with "/" and has no space yet. The message as typed, slash included,
     must appear in the command's name, case ignored. Enter runs the command; Tab fills in "/name ". */
  CH.init('[data-ch-slash]', (ta) => {
    const list = document.getElementById(ta.dataset.chSlash);
    if (!list) return;
    CH.autocomplete(ta, list, {
      token: (v) => (v.startsWith('/') && !/\s/.test(v) ? { query: v } : null),
      matches: (o, q) => (o.dataset.value || '').toLowerCase().includes(q.toLowerCase()),
      replace: (v, o) => `${o.dataset.value} `,
      sendOnEnter: true,
    });
  });
})();
