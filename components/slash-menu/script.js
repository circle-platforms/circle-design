/* Pickers that open at the caret of a textarea: "/" for commands at the start of a line, "@" for mentions.
   CH.caretPoint measures where the caret is; CH.autocomplete wires a textarea to a listbox (CH.listbox). */
(() => {
  const COPY = ['boxSizing', 'width', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth', 'borderStyle', 'fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'letterSpacing', 'lineHeight', 'textIndent', 'textTransform', 'tabSize', 'wordSpacing'];

  CH.caretPoint = (ta, pos = ta.selectionStart) => {
    const cs = getComputedStyle(ta);
    const mirror = document.createElement('div');
    for (const p of COPY) mirror.style[p] = cs[p];
    mirror.style.position = 'absolute';
    mirror.style.visibility = 'hidden';
    mirror.style.whiteSpace = 'pre-wrap';
    mirror.style.overflowWrap = 'break-word';
    mirror.style.top = '0';
    mirror.style.left = '-9999px';
    mirror.textContent = ta.value.slice(0, pos);
    const mark = document.createElement('span');
    mark.textContent = ta.value.slice(pos) || '.';
    mirror.append(mark);
    document.body.append(mirror);
    const r = ta.getBoundingClientRect();
    const line = parseFloat(cs.lineHeight) || 20;
    const x = r.left + mark.offsetLeft - ta.scrollLeft;
    const y = r.top + mark.offsetTop - ta.scrollTop;
    mirror.remove();
    return { x, y, bottom: y + line, line };
  };

  /* trigger: "/" or "@". atLineStart: the trigger only counts at the start of a line (slash commands). */
  CH.autocomplete = (ta, list, { trigger, atLineStart = false, insert }) => {
    const empty = list.querySelector('.ch-menu-empty');
    const esc = trigger.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp(`${atLineStart ? '(?:^|\\n)' : '(?:^|\\s)'}${esc}([^\\s${esc}]*)$`);
    let token = null;
    let dismissedAt = -1;
    const isOpen = () => list.matches(':popover-open');
    const close = () => { if (isOpen()) list.hidePopover(); ta.removeAttribute('aria-activedescendant'); ta.setAttribute('aria-expanded', 'false'); };
    const lb = CH.listbox(ta, list, { onPick: (o) => pick(o), onEscape: () => { if (!isOpen()) return false; dismissedAt = token?.start ?? -1; close(); return true; } });
    ta.setAttribute('aria-expanded', 'false');

    const filter = (q) => {
      let n = 0;
      for (const o of list.querySelectorAll('[role="option"]')) {
        const label = o.querySelector('.ch-menu-label');
        const text = label.dataset.text ?? label.textContent;
        const hit = !q || text.toLowerCase().includes(q.toLowerCase()) || (o.dataset.search || '').toLowerCase().includes(q.toLowerCase());
        o.hidden = !hit;
        CH.highlight(label, hit ? q : '');
        if (hit) n++;
      }
      for (const g of list.querySelectorAll('.ch-menu-group')) g.hidden = !g.querySelector('[role="option"]:not([hidden])');
      if (empty) { empty.hidden = n > 0; const slot = empty.querySelector('[data-ch-q]'); if (slot) slot.textContent = `${trigger}${q}`; }
      return n;
    };

    const update = () => {
      const pos = ta.selectionStart;
      if (pos !== ta.selectionEnd) return close();
      const before = ta.value.slice(0, pos);
      const m = before.match(pattern);
      if (!m) { token = null; dismissedAt = -1; return close(); }
      const start = pos - m[1].length - trigger.length;
      token = { start, end: pos, query: m[1] };
      if (start === dismissedAt) return;
      filter(m[1]);
      if (!isOpen()) list.showPopover();
      ta.setAttribute('aria-expanded', 'true');
      const p = CH.caretPoint(ta, start);
      CH.place({ x: p.x - 8, y: p.bottom }, list, { placement: 'bottom-start', gap: 4 });
      lb.setActive(null);
      lb.move('first');
    };

    const pick = (opt) => {
      if (!token) return;
      const text = insert ? insert(opt) : `${trigger}${opt.dataset.value} `;
      ta.setRangeText(text, token.start, token.end, 'end');
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      token = null;
      close();
      ta.focus();
      list.dispatchEvent(new CustomEvent('ch-select', { bubbles: true, detail: { value: opt.dataset.value, option: opt, text } }));
    };

    ta.addEventListener('input', update);
    ta.addEventListener('click', update);
    ta.addEventListener('keyup', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Home' || e.key === 'End') update(); });
    ta.addEventListener('keydown', (e) => { if (e.key === 'Tab' && isOpen() && lb.active()) { e.preventDefault(); pick(lb.active()); } });
    ta.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== ta) close(); }, 0));
    return { close, update };
  };

  CH.init('[data-ch-slash]', (ta) => {
    const list = document.getElementById(ta.dataset.chSlash);
    if (list) CH.autocomplete(ta, list, { trigger: '/', atLineStart: true });
  });
})();
