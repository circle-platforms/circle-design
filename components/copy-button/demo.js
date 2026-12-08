/* Demo: a button that behaves as if the browser refused the clipboard, to show the fallback. */
document.addEventListener('click', (e) => {
  const btn = e.target.closest?.('.ch-copy[data-g-copy-refused]');
  if (!btn) return;
  e.stopImmediatePropagation();
  const { from } = CH.copySource(btn);
  CH.copyFeedback(btn, CH.selectText(from) ? 'selected' : 'failed');
}, true);
