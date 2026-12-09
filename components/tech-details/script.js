/* icons: copy check */
/* Technical details: copy one line, one block (参数、输出), or all lines as "名称：值". */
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
  const flash = (btn, size, label) => {
    clearTimeout(btn._chTimer);
    const original = btn._chOriginal ??= btn.innerHTML;
    btn.classList.add('is-done');
    btn.innerHTML = CH.icon('check', size, 'ch-m-draw') + (label ? `<span>${label}</span>` : '');
    btn._chTimer = setTimeout(() => { btn.classList.remove('is-done'); btn.innerHTML = original; }, 1500);
  };
  document.addEventListener('click', async (e) => {
    const one = e.target.closest?.('.ch-tech-copy');
    const all = e.target.closest?.('.ch-tech-all');
    if (!one && !all) return;
    const tech = (one || all).closest('.ch-tech');
    if (one) {
      const block = one.closest('.ch-tech-block');
      const row = block || one.closest('.ch-tech-list > div');
      const name = block ? one.getAttribute('aria-label').replace(/^复制\s*/, '') : row.querySelector('dt').textContent.trim();
      const value = (block ? block.querySelector('.ch-tech-pre') : row.querySelector('dd')).textContent.trim();
      if (!(await write(value))) return CH.announce('没能复制，请手动选中后复制');
      flash(one, 13);
      CH.announce(`已复制${name}`);
    } else {
      const lines = [...tech.querySelectorAll('.ch-tech-list > div')].map((r) => `${r.querySelector('dt').textContent.trim()}：${r.querySelector('dd').textContent.trim()}`);
      if (!(await write(lines.join('\n')))) return CH.announce('没能复制，请手动选中后复制');
      flash(all, 13, '已复制');
      CH.announce(`已复制全部 ${lines.length} 行技术详情`);
    }
  });
})();
