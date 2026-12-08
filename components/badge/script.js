/* icons: check x triangle-alert loader-circle circle-dashed clock */
/* CH.setStatus(el, tone, text): change a badge or compact status in place, the way live updates arrive.
   The mark pops (or the dot blips), the words fade in; nothing slides or counts. */
(() => {
  const TONES = ['pass', 'fail', 'warn', 'info', 'pending'];
  const ICON = { pass: 'check', fail: 'x', warn: 'triangle-alert', info: 'loader-circle', pending: 'circle-dashed', wait: 'clock' };
  CH.setStatus = (el, tone, text, { waiting = false } = {}) => {
    const base = el.classList.contains('ch-status') ? 'ch-status' : 'ch-badge';
    for (const t of TONES) el.classList.remove(`${base}--${t}`);
    el.classList.add(`${base}--${tone}`);
    for (const n of [...el.childNodes]) if (!(n.nodeType === 1 && n.matches('b'))) n.remove();
    let mark;
    if (base === 'ch-status') {
      mark = document.createElement('span');
      mark.className = `ch-dot ch-m-blip${tone === 'info' ? ' ch-m-pulse' : ''}`;
    } else {
      const tpl = document.createElement('template');
      const name = tone === 'info' && waiting ? ICON.wait : ICON[tone];
      tpl.innerHTML = CH.icon(name, 12, tone === 'info' && !waiting ? 'ch-spinning' : 'ch-m-pop');
      mark = tpl.content.firstElementChild;
    }
    const words = document.createElement('span');
    words.className = 'ch-m-fade';
    words.textContent = text;
    el.prepend(mark, words);
  };
})();
