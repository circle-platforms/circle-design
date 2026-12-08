/* Code blocks: copy (line numbers are generated content, so innerText leaves them out), wrap, open the rest. */
CH.init('.ch-code', (code) => {
  code.addEventListener('click', async (e) => {
    const copy = e.target.closest('.ch-code-copy');
    if (copy) {
      const text = [...code.querySelectorAll('.ch-code-line')].map((l) => l.textContent.replace(/^\$ /, '')).join('\n') || code.querySelector('code')?.innerText || '';
      try {
        await navigator.clipboard.writeText(text);
        copy.classList.add('is-copied');
        copy.setAttribute('aria-label', '已复制');
        CH.announce('已复制');
        setTimeout(() => { copy.classList.remove('is-copied'); copy.setAttribute('aria-label', '复制代码'); }, 1500);
      } catch { CH.announce('没有复制成功，可以选中代码后手动复制'); }
    }
    const wrap = e.target.closest('[data-ch-code-wrap]');
    if (wrap) {
      const on = wrap.getAttribute('aria-pressed') !== 'true';
      wrap.setAttribute('aria-pressed', String(on));
      code.classList.toggle('is-wrap', on);
    }
    if (e.target.closest('.ch-code-more')) {
      code.classList.remove('is-clipped');
      code.querySelector('.ch-code-body')?.focus();
    }
  });
});
