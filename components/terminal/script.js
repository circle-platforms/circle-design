/* Terminal blocks: "复制完整输出" copies the output only, without the prompt. */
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
      try { await navigator.clipboard.writeText(text); CH.announce('已复制完整终端输出'); copy.setAttribute('aria-label', '已复制'); setTimeout(() => copy.setAttribute('aria-label', '复制完整输出'), 1500); }
      catch { CH.announce('剪贴板不可用，可以选中文字后手动复制'); }
    }
  });
});
