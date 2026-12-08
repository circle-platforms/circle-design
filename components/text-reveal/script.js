/* CH.reveal(el, text?): split el's text into characters (Chinese) or words (Latin) and let them come up into focus
   one after another. The full text stays readable to screen readers in a hidden copy. [data-reveal] plays the
   first time el is seen. */
(() => {
  const units = (text) => text.match(/[⺀-鿿豈-﫿＀-￯　-〿]|[^\s⺀-鿿豈-﫿＀-￯　-〿]+|\s+/g) || [];
  CH.reveal = (el, text) => {
    const full = text ?? el.dataset.revealText ?? el.textContent;
    el.dataset.revealText = full;
    el.classList.add('ch-reveal');
    const list = units(full);
    const total = Math.max(1, list.filter((u) => !/^\s+$/.test(u)).length);
    el.style.setProperty('--reveal-step', `${Math.min(22, Math.round(900 / total))}ms`);
    let i = 0;
    const html = list.map((u) => (/^\s+$/.test(u) ? u : `<span class="ch-reveal-u" data-vars="--i:${i++}">${u.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>`)).join('');
    el.innerHTML = `<span class="ch-visually-hidden"></span><span aria-hidden="true">${html}</span>`;
    el.firstChild.textContent = full;
    CH.vars(el);
    el.classList.remove('is-playing', 'is-waiting');
    void el.offsetWidth;
    el.classList.add('is-playing');
  };
  CH.init('[data-reveal]', (el) => {
    const text = el.textContent;
    el.dataset.revealText = text;
    el.classList.add('ch-reveal');
    if (!CH.motionOK()) return;
    el.classList.add('is-waiting');
    CH.inView(el, () => CH.reveal(el, text));
  });
  document.addEventListener('ch:replay', (e) => { for (const el of e.target.querySelectorAll?.('[data-reveal]') || []) CH.reveal(el); });
})();
