/* Command palette: ⌘K / Ctrl K opens the page's dialog[data-ch-cmdk-hotkey]; the field filters the items,
   ↑↓ move, Enter runs the highlighted one, Esc closes. Built on CH.listbox from the combobox. */
(() => {
  document.addEventListener('keydown', (e) => {
    if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'k' || e.altKey || e.shiftKey) return;
    const d = document.querySelector('dialog[data-ch-cmdk-hotkey]');
    if (!d) return;
    e.preventDefault();
    if (d.open) d.close(); else d.showModal();
  });

  CH.init('[data-ch-cmdk]', (dlg) => {
    const input = dlg.querySelector('.ch-cmdk-search input');
    const results = dlg.querySelector('.ch-cmdk-results');
    const empty = results.querySelector('.ch-menu-empty');
    if (!input || !results || !CH.listbox) return;
    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-expanded', 'true');

    const filter = () => {
      const q = input.value.trim();
      const ql = q.toLowerCase();
      let n = 0;
      for (const o of results.querySelectorAll('[role="option"]')) {
        const label = o.querySelector('.ch-menu-label');
        const text = label.dataset.text ?? label.textContent;
        const hit = !q || text.toLowerCase().includes(ql) || (o.dataset.search || '').toLowerCase().includes(ql);
        o.hidden = !hit;
        CH.highlight(label, hit ? q : '');
        if (hit) n++;
      }
      for (const g of results.querySelectorAll('[role="group"]')) g.hidden = !g.querySelector('[role="option"]:not([hidden])');
      if (empty) { empty.hidden = n > 0; const slot = empty.querySelector('[data-ch-q]'); if (slot) slot.textContent = q; }
      lb.setActive(null);
      results.scrollTop = 0;
      // A different set of results comes in through a blur, then the highlight lands on the first one.
      const sig = [...results.querySelectorAll('[role="option"]:not([hidden])')].map((o) => o.id || o.textContent).join('|') + (empty?.hidden ? '' : '∅');
      if (sig !== lastSig && lastSig !== null && CH.motionOK()) { results.classList.remove('ch-cmdk-swap'); void results.offsetWidth; results.classList.add('ch-cmdk-swap'); }
      lastSig = sig;
      lb.move('first');
    };
    let lastSig = null;
    const run = (opt) => {
      const label = (opt.querySelector('.ch-menu-label').dataset.text ?? opt.querySelector('.ch-menu-label').textContent).trim();
      dlg.close(opt.dataset.value || label);
      dlg.dispatchEvent(new CustomEvent('ch-select', { bubbles: true, detail: { value: opt.dataset.value || label, label, option: opt } }));
      if (opt.dataset.href) location.href = opt.dataset.href;
    };
    const lb = CH.listbox(input, results, { onPick: run, onEscape: () => false });
    input.addEventListener('input', filter);

    // Every opening starts fresh: empty field, first item highlighted.
    const reset = () => { input.value = ''; lastSig = null; filter(); input.focus(); };
    dlg.addEventListener('toggle', (e) => { if (e.newState === 'open') reset(); });
    if (!('ontoggle' in HTMLDialogElement.prototype)) new MutationObserver(() => { if (dlg.open) reset(); }).observe(dlg, { attributeFilter: ['open'] });
  });
})();
