/* icons: copy check */
/* Copyable values: copy the value of the row, draw a check, say what was copied. */
(() => {
  const write = async (text) => {
    try { await navigator.clipboard.writeText(text); return true; } catch {
      const ta = Object.assign(document.createElement('textarea'), { value: text });
      ta.setAttribute('readonly', '');
      ta.style.setProperty('position', 'fixed');
      ta.style.setProperty('opacity', '0');
      document.body.append(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    }
  };
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest?.('.ch-kv-copy');
    if (!btn) return;
    const row = btn.closest('.ch-kv > div');
    const value = btn.dataset.copy ?? row?.querySelector('dd')?.textContent.trim() ?? '';
    const what = row?.querySelector('dt')?.textContent.trim() || '';
    if (!(await write(value))) { CH.announce('没能复制，请手动选中后复制'); return; }
    clearTimeout(btn._chTimer);
    btn.classList.add('is-done');
    btn.innerHTML = CH.icon('check', 14, 'ch-m-draw');
    CH.announce(`已复制${what}`);
    btn._chTimer = setTimeout(() => { btn.classList.remove('is-done'); btn.innerHTML = CH.icon('copy', 14); }, 1500);
  });
})();
