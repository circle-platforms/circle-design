/* Copy to the clipboard. CH.copyText is shared: code blocks, technical details and tokens all copy the same way.
   When the browser refuses the clipboard, the text is selected instead so ⌘C / Ctrl C finishes the job. */
(() => {
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const copyKey = isMac ? '⌘C' : 'Ctrl C';

  CH.selectText = (el) => {
    if (!el) return false;
    if (el.matches('input, textarea')) { el.focus(); el.select(); return true; }
    const range = document.createRange();
    range.selectNodeContents(el);
    const sel = getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    return true;
  };

  /* Resolves to "copied", "selected" (the fallback) or "failed". */
  CH.copyText = async (text, { from } = {}) => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('no clipboard');
      await navigator.clipboard.writeText(text);
      return 'copied';
    } catch {
      return CH.selectText(from) ? 'selected' : 'failed';
    }
  };

  /* Show the outcome on a copy button and say it once. */
  const timers = new WeakMap();
  CH.copyFeedback = (btn, result) => {
    clearTimeout(timers.get(btn));
    if (result === 'failed') { CH.announce(`复制失败：选中文字后按 ${copyKey}`); return; }
    delete btn.dataset.state;
    void btn.offsetWidth;
    btn.dataset.state = result;
    const what = btn.dataset.copyWhat || '';
    CH.announce(result === 'copied' ? `已复制${what}` : `已选中，按 ${copyKey} 复制`);
    timers.set(btn, setTimeout(() => { delete btn.dataset.state; }, result === 'copied' ? 1500 : 4000));
  };

  /* What a button copies: data-copy="…", the element named by data-copy-target, or the value it sits next to. */
  CH.copySource = (btn) => {
    if (btn.dataset.copy != null) return { text: btn.dataset.copy, from: null };
    const target = btn.dataset.copyTarget ? document.querySelector(btn.dataset.copyTarget) : btn.closest('.ch-copy-value')?.querySelector('code, span');
    if (!target) return { text: '', from: null };
    return { text: target.matches('input, textarea') ? target.value : (target.dataset.full ?? target.textContent), from: target };
  };

  document.addEventListener('click', async (e) => {
    const btn = e.target.closest?.('.ch-copy');
    if (!btn || btn.getAttribute('aria-disabled') === 'true') return;
    const { text, from } = CH.copySource(btn);
    CH.copyFeedback(btn, await CH.copyText(text, { from }));
  });

  /* The fallback hint names the right key for this system. */
  CH.init('.ch-copy .is-selected', (el) => { el.textContent = `按 ${copyKey} 复制`; });
})();
