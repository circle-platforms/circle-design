/* Terminal blocks: reveal earlier lines; copy the output only. */
CH.init('.ch-term', (term) => {
  term.addEventListener('click', async (e) => {
    if (e.target.closest('.ch-term-more')) {
      term.classList.add('is-open');
      const out = term.querySelector('.ch-term-out');
      term.querySelector('.ch-term-more')?.setAttribute('aria-expanded', 'true');
      out?.focus();
    }
    const copy = e.target.closest('[data-ch-term-copy]');
    if (copy) {
      const out = term.querySelector('.ch-term-out');
      const was = term.classList.contains('is-open');
      term.classList.add('is-open');
      const text = out.innerText;
      if (!was) term.classList.remove('is-open');
      try { await navigator.clipboard.writeText(text); CH.announce('已复制输出'); copy.setAttribute('aria-label', '已复制'); setTimeout(() => copy.setAttribute('aria-label', '复制输出'), 1500); }
      catch { CH.announce('没有复制成功，可以选中文字后手动复制'); }
    }
  });
});
