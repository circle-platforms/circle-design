/* CH.listbox: a list of options that follows a text field. Focus stays in the field; the highlighted option
   travels through aria-activedescendant. Used by the combobox, the people picker, the command palette, and
   the slash and mention pickers in the composer. */
(() => {
  /* CH.glide(box): one highlight pill per list that slides from item to item (menus, listboxes, the palette).
     Items keep their own highlight where this is not used. */
  CH.glide = (box) => {
    if (box._chGlide) return box._chGlide;
    const pill = document.createElement('span');
    pill.className = 'ch-menu-glide';
    pill.setAttribute('aria-hidden', 'true');
    box.classList.add('ch-menu-glidebox');
    box.prepend(pill);
    let on = false;
    const api = {
      to(item, { instant = false } = {}) {
        if (!item || item.hidden || !item.offsetParent) return api.hide();
        // Layout offsets, not client rects: the list may still be scaling in while the first item is chosen.
        let x = 0, y = 0;
        for (let n = item; n && n !== box; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; if (n.offsetParent && !box.contains(n.offsetParent) && n.offsetParent !== box) break; }
        const jump = instant || !on || !CH.motionOK();
        pill.classList.toggle('is-instant', jump);
        pill.style.setProperty('--gx', `${x}px`);
        pill.style.setProperty('--gy', `${y}px`);
        pill.style.setProperty('--gw', `${item.offsetWidth}px`);
        pill.style.setProperty('--gh', `${item.offsetHeight}px`);
        pill.dataset.tone = item.classList.contains('ch-menu-item--danger') ? 'danger' : '';
        if (jump) { void pill.offsetWidth; pill.classList.remove('is-instant'); }
        pill.classList.add('is-on');
        on = true;
      },
      hide() { pill.classList.remove('is-on'); on = false; },
    };
    box._chGlide = api;
    return api;
  };

  CH.listbox = (field, list, { onPick, onEscape, loop = true } = {}) => {
    list.setAttribute('role', 'listbox');
    field.setAttribute('aria-controls', list.id || (list.id = CH.uid('lb')));
    field.setAttribute('aria-autocomplete', field.getAttribute('aria-autocomplete') || 'list');
    let active = null;
    const options = () => [...list.querySelectorAll('[role="option"]')].filter((o) => !o.hidden && o.getAttribute('aria-disabled') !== 'true' && !o.closest('[hidden]'));
    const glide = CH.glide(list);
    const setActive = (opt, { scroll = true } = {}) => {
      if (active) active.classList.remove('is-active');
      active = opt || null;
      if (active) {
        if (!active.id) active.id = CH.uid('opt');
        active.classList.add('is-active');
        field.setAttribute('aria-activedescendant', active.id);
        if (scroll) active.scrollIntoView({ block: 'nearest' });
        glide.to(active);
      } else { field.removeAttribute('aria-activedescendant'); glide.hide(); }
    };
    const move = (step) => {
      const list_ = options();
      if (!list_.length) return setActive(null);
      const i = list_.indexOf(active);
      let next;
      if (step === 'first') next = list_[0];
      else if (step === 'last') next = list_.at(-1);
      else if (i < 0) next = step > 0 ? list_[0] : list_.at(-1);
      else next = loop ? list_[(i + step + list_.length) % list_.length] : list_[Math.max(0, Math.min(list_.length - 1, i + step))];
      setActive(next);
    };
    field.addEventListener('keydown', (e) => {
      if (e.isComposing) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      else if (e.key === 'Enter' && active) { e.preventDefault(); onPick?.(active, e); }
      else if (e.key === 'Escape') { if (onEscape?.(e) !== false) e.preventDefault(); }
    });
    // The pointer highlights; a press picks without taking focus from the field.
    list.addEventListener('pointermove', (e) => { const o = e.target.closest('[role="option"]'); if (o && o !== active && options().includes(o)) setActive(o, { scroll: false }); });
    list.addEventListener('mousedown', (e) => { if (e.target.closest('[role="option"]')) e.preventDefault(); });
    list.addEventListener('click', (e) => { const o = e.target.closest('[role="option"]'); if (o && options().includes(o)) { setActive(o, { scroll: false }); onPick?.(o, e); } });
    list.addEventListener('toggle', (e) => { if (e.newState === 'closed') glide.hide(); });
    return { setActive, move, options, active: () => active, glide };
  };

  /* Wrap the part of a label that matches the query in <mark>, without touching the rest. */
  CH.highlight = (el, query) => {
    const text = el.dataset.text ?? (el.dataset.text = el.textContent);
    if (!query) { el.textContent = text; return; }
    const i = text.toLowerCase().indexOf(query.toLowerCase());
    if (i < 0) { el.textContent = text; return; }
    el.replaceChildren(text.slice(0, i), Object.assign(document.createElement('mark'), { textContent: text.slice(i, i + query.length) }), text.slice(i + query.length));
  };

  /* The combobox: a field, a button that shows every option, a popover listbox under the field. */
  CH.init('[data-ch-combo]', (box) => {
    const input = box.querySelector('input');
    const list = document.getElementById(box.dataset.chCombo);
    const toggle = box.querySelector('.ch-combo-toggle');
    const empty = list.querySelector('.ch-combo-empty');
    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-expanded', 'false');
    const isOpen = () => list.matches(':popover-open');
    const open = () => {
      if (isOpen()) return;
      try { list.showPopover({ source: box }); } catch { list.showPopover(); }
      if (!CH.anchorSupported) { CH.place(box, list, { placement: 'bottom-start', gap: 4 }); list.style.setProperty('width', `${box.offsetWidth}px`); }
    };
    const close = () => { if (isOpen()) list.hidePopover(); };
    const filter = () => {
      const q = input.value.trim();
      let n = 0;
      for (const o of list.querySelectorAll('[role="option"]')) {
        const label = o.querySelector('.ch-menu-label');
        const text = label.dataset.text ?? label.textContent;
        const ql = q.toLowerCase();
        const hit = !q || text.toLowerCase().includes(ql) || (o.dataset.search || '').toLowerCase().includes(ql);
        o.hidden = !hit;
        CH.highlight(label, hit ? q : '');
        if (hit) n++;
      }
      for (const g of list.querySelectorAll('.ch-menu-group')) g.hidden = !g.querySelector('[role="option"]:not([hidden])');
      if (empty) { empty.hidden = n > 0; const q2 = empty.querySelector('[data-ch-combo-q]'); if (q2) q2.textContent = q; }
      lb.setActive(null);
      if (q) lb.move('first');
      return n;
    };
    const pick = (opt) => {
      for (const o of list.querySelectorAll('[role="option"]')) o.setAttribute('aria-selected', String(o === opt));
      const label = opt.querySelector('.ch-menu-label');
      input.value = label.dataset.text ?? label.textContent;
      close();
      box.dispatchEvent(new CustomEvent('ch-change', { bubbles: true, detail: { value: opt.dataset.value ?? input.value, option: opt } }));
    };
    const lb = CH.listbox(input, list, {
      onPick: pick,
      onEscape: () => { if (isOpen()) { close(); return true; } if (input.value) { input.value = ''; filter(); return true; } return false; },
    });
    input.addEventListener('input', () => { open(); filter(); });
    input.addEventListener('keydown', (e) => { if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !isOpen()) { open(); filter(); } if (e.key === 'Tab') close(); });
    input.addEventListener('blur', () => setTimeout(() => { if (!box.contains(document.activeElement)) close(); }, 0));
    toggle?.addEventListener('mousedown', (e) => e.preventDefault());
    toggle?.addEventListener('click', () => { if (isOpen()) close(); else { input.focus(); open(); filter(); const sel = list.querySelector('[aria-selected="true"]:not([hidden])'); if (sel) lb.setActive(sel); } });
    list.addEventListener('toggle', (e) => {
      const opened = e.newState === 'open';
      input.setAttribute('aria-expanded', String(opened));
      toggle?.setAttribute('aria-expanded', String(opened));
      box.classList.toggle('is-open', opened);
    });
  });
})();
