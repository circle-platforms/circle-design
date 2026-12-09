/* Search fields: clear, Esc, an optional shortcut, and a busy state the page can drive.
   The page listens for "ch-search" (detail.query) and calls CH.searchDone(field, count, query) when results arrive. */
(() => {
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

  CH.init('.ch-search', (box) => {
    const input = box.querySelector(':scope > input');
    if (!input) return;
    if (!input.placeholder) input.placeholder = ' ';
    let wait, slow;
    const fire = () => {
      clearTimeout(wait);
      clearTimeout(slow);
      wait = setTimeout(() => {
        slow = setTimeout(() => box.setAttribute('aria-busy', 'true'), 300 - 200);
        box.dispatchEvent(new CustomEvent('ch-search', { bubbles: true, detail: { query: input.value.trim() } }));
      }, 200);
    };
    box._chSearchSlow = () => clearTimeout(slow);
    input.addEventListener('input', fire);
    box.querySelector('.ch-search-clear')?.addEventListener('click', () => { input.value = ''; input.focus(); fire(); });
    input.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (input.value) { e.preventDefault(); input.value = ''; fire(); } else input.blur();
    });
  });

  /* Report results: stops the spinner, writes the line under the field, says it once. */
  CH.searchDone = (box, count, query) => {
    box._chSearchSlow?.();
    box.removeAttribute('aria-busy');
    const line = box.parentElement.querySelector('.ch-search-result');
    if (line) {
      const kind = !query ? 'none' : count ? 'found' : 'empty';
      const was = line.dataset.kind;
      line.hidden = kind === 'none';
      if (kind === 'found') {
        /* The count rolls from the last count to the new one; the sentence itself only swaps when its kind changes. */
        if (was !== 'found') { line.innerHTML = '找到 <b>0</b> 条'; line.classList.remove('ch-m-swap'); void line.offsetWidth; line.classList.add('ch-m-swap'); }
        CH.countUp(line.querySelector('b'), count, { from: box._chCount ?? 0, duration: CH.dur('dur-slow') * 1.6 });
        box._chCount = count;
      } else if (kind === 'empty') {
        line.innerHTML = '没有匹配“<mark></mark>”的知识。换个说法，或在全部知识里找。';
        line.querySelector('mark').append(query);
        line.classList.remove('ch-m-swap'); void line.offsetWidth; line.classList.add('ch-m-swap');
        box._chCount = 0;
      } else box._chCount = 0;
      line.dataset.kind = kind;
    }
    if (query) CH.announce(count ? `找到 ${count} 条` : `没有匹配“${query}”的知识`);
  };

  /* Shortcut hints follow the system; a field marked data-shortcut gets focused by that key. */
  CH.init('.ch-search > .ch-kbd[data-mod]', (k) => { k.textContent = isMac ? '⌘K' : 'Ctrl K'; });
  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.target.closest?.('input, textarea, select, [contenteditable]')) return;
    for (const box of document.querySelectorAll('.ch-search[data-shortcut]')) {
      const key = box.dataset.shortcut;
      const hit = key === 'mod+k' ? (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' : e.key === key && !e.metaKey && !e.ctrlKey && !e.altKey;
      if (!hit) continue;
      e.preventDefault();
      const input = box.querySelector(':scope > input');
      input.focus();
      input.select();
      return;
    }
  });
})();
