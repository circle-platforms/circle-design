/* Demo: replay clears the selection so the bar can rise again. */
CH.init('.g-bulk-wrap', (wrap) => {
  wrap.addEventListener('ch:replay', () => {
    const clear = wrap.querySelector('[data-ch-bulk-clear]');
    const any = wrap.querySelector('input[data-ch-select]:checked');
    if (any) clear?.click();
  });
});
