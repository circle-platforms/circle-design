/* CH.errorAgain(el, text): the same error came back after a retry — a short shake draws the eye, the changed line
   (if given) is replaced with a blur crossfade, and the outcome is announced. */
CH.errorAgain = (el, { line, value, announce } = {}) => {
  el.classList.remove('is-again');
  void el.offsetWidth;
  el.classList.add('is-again');
  if (line && value != null) {
    line.textContent = value;
    line.classList.remove('ch-m-swap');
    void line.offsetWidth;
    line.classList.add('ch-m-swap');
  }
  if (announce) CH.announce(announce);
};
