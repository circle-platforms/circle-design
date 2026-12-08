/* Where field-sizing is missing, grow the textarea to its content by hand (between its min and max). */
if (!CSS.supports('field-sizing', 'content')) {
  CH.init('.ch-textarea > textarea', (ta) => {
    const fit = () => {
      ta.style.setProperty('height', 'auto');
      ta.style.setProperty('height', `${ta.scrollHeight}px`);
    };
    ta.addEventListener('input', fit);
    new ResizeObserver(fit).observe(ta.parentElement);
    fit();
  });
}
