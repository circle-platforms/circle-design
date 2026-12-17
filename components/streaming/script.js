/* CH.stream(el).append(text) adds text to the last block with a fade; .end() and .stop() finish it.
   The stop button (data-ch-stream-stop) and Esc dispatch ch-stop on the stream element. */
CH.stream = (el) => {
  const text = el.querySelector('.ch-stream-text');
  const caret = () => {
    let c = text.querySelector('.ch-stream-caret');
    if (!c) { c = document.createElement('span'); c.className = 'ch-stream-caret'; c.setAttribute('aria-hidden', 'true'); }
    const last = text.lastElementChild?.matches('ul, ol') ? text.lastElementChild.lastElementChild : text.lastElementChild;
    (last || text).append(c);
  };
  const set = (state) => { el.dataset.state = state; el.setAttribute('aria-busy', String(state === 'streaming')); };
  return {
    block(tag = 'p') {
      const b = document.createElement(tag);
      if (tag === 'li') {
        let list = text.lastElementChild;
        if (!list?.matches('ul, ol')) { list = document.createElement('ul'); text.append(list); }
        list.append(b);
      } else text.append(b);
      caret();
      return this;
    },
    append(chunk) {
      set('streaming');
      const target = text.querySelector('.ch-stream-caret')?.parentElement || text.lastElementChild || text;
      const span = document.createElement('span');
      span.className = 'ch-stream-chunk';
      /* Words: Latin runs with their trailing space, Chinese two characters at a time, punctuation on its own. */
      const words = chunk.match(/[\u3400-\u9fff\uf900-\ufaff]{1,2}|[A-Za-z0-9_.:/()'"@#%+\-–]+\s*|\s+|./gu) || [chunk];
      words.forEach((w, i) => {
        const word = document.createElement('span');
        word.className = 'ch-stream-word';
        word.style.setProperty('--i', String(i));
        word.textContent = w;
        span.append(word);
      });
      const c = target.querySelector(':scope > .ch-stream-caret');
      c ? c.before(span) : target.append(span);
      return this;
    },
    end() { set('done'); CH.announce('回复已完成'); return this; },
    stop() { set('stopped'); CH.announce('已中断'); return this; },
    fail() { set('error'); return this; },
    reset() { text.replaceChildren(); set('streaming'); caret(); return this; },
  };
};

CH.init('.ch-stream', (el) => {
  el.addEventListener('click', (e) => {
    const more = e.target.closest('.ch-stream-fail-line > [aria-controls]');
    const said = more && document.getElementById(more.getAttribute('aria-controls'));
    if (said) {
      said.hidden = !said.hidden;
      more.setAttribute('aria-expanded', String(!said.hidden));
    }
    if (e.target.closest('[data-ch-stream-stop]')) el.dispatchEvent(new CustomEvent('ch-stop', { bubbles: true }));
  });
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  const live = document.querySelector('.ch-stream[data-state="streaming"]');
  if (live && !e.target.closest?.('dialog, [popover]')) live.dispatchEvent(new CustomEvent('ch-stop', { bubbles: true }));
});
