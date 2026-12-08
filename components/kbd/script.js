/* Keys written as data-keys="mod+shift+p" become caps for this system: ⌘ ⇧ P on macOS, Ctrl Shift P elsewhere.
   data-platform="mac" or "win" on the element or an ancestor fixes the system (used in docs). */
(() => {
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const MAC = { mod: ['⌘', 'Command'], shift: ['⇧', 'Shift'], alt: ['⌥', 'Option'], ctrl: ['⌃', 'Control'] };
  const WIN = { mod: ['Ctrl'], shift: ['Shift'], alt: ['Alt'], ctrl: ['Ctrl'] };
  const COMMON = { enter: ['↵', 'Enter'], esc: ['Esc'], tab: ['Tab'], up: ['↑', '上'], down: ['↓', '下'], left: ['←', '左'], right: ['→', '右'], space: ['Space'], backspace: ['⌫', 'Backspace'], slash: ['/'] };

  CH.keys = (spec, platform) => {
    const mac = platform ? platform === 'mac' : isMac;
    return spec.split('+').map((k) => {
      const key = k.trim().toLowerCase();
      const hit = (mac ? MAC : WIN)[key] || COMMON[key];
      return hit ? { text: hit[0], label: hit[1] } : { text: key.length === 1 ? key.toUpperCase() : k.trim(), label: null };
    });
  };

  CH.init('.ch-kbd[data-keys]', (el) => {
    const platform = el.closest('[data-platform]')?.dataset.platform;
    el.replaceChildren(...CH.keys(el.dataset.keys, platform).map(({ text, label }) => {
      const k = document.createElement('kbd');
      k.textContent = text;
      if (label && label !== text) k.setAttribute('aria-label', label);
      return k;
    }));
  });
})();

/* The caps answer the keyboard: while a key is held, every cap showing it sinks a pixel. Nothing is intercepted. */
(() => {
  const CAP = { '⌘': 'meta', command: 'meta', ctrl: 'control', '⌃': 'control', control: 'control', '⇧': 'shift', shift: 'shift', '⌥': 'alt', option: 'alt', alt: 'alt', '↵': 'enter', enter: 'enter', esc: 'escape', '↑': 'arrowup', '↓': 'arrowdown', '←': 'arrowleft', '→': 'arrowright', 'space': ' ', tab: 'tab', '⌫': 'backspace' };
  const idOf = (cap) => {
    const t = (cap.getAttribute('aria-label') || cap.textContent).trim().toLowerCase();
    const raw = cap.textContent.trim().toLowerCase();
    return CAP[raw] || CAP[t] || raw;
  };
  const caps = () => document.querySelectorAll('.ch-kbd > kbd, kbd.ch-kbd:not(:has(> kbd))');
  const set = (key, on) => {
    for (const cap of caps()) if (idOf(cap) === key) cap.classList.toggle('is-down', on);
  };
  document.addEventListener('keydown', (e) => { if (!e.repeat) set(e.key.toLowerCase(), true); });
  document.addEventListener('keyup', (e) => {
    set(e.key.toLowerCase(), false);
    if (e.key === 'Meta' || e.key === 'Control') for (const cap of document.querySelectorAll('.ch-kbd .is-down, kbd.ch-kbd.is-down')) cap.classList.remove('is-down');
  });
  addEventListener('blur', () => { for (const cap of document.querySelectorAll('.is-down')) cap.classList.remove('is-down'); });
})();
