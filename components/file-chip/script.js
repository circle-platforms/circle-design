/* icons: check */
/* Files: progress while uploading, a failure that stays, removal that folds the chip away.
   CH.setFileProgress(chip, pct) and CH.setFileFailed(chip, reason) are what an uploader calls. */
(() => {
  const ms = (name) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) || 0;

  /* Split "name.ext" so the extension never disappears into the ellipsis. */
  CH.init('.ch-file-name[data-name]', (el) => {
    const name = el.dataset.name;
    const dot = name.lastIndexOf('.');
    const base = dot > 0 ? name.slice(0, dot) : name;
    const ext = dot > 0 ? name.slice(dot) : '';
    el.innerHTML = '<span class="ch-file-base"></span><span class="ch-file-ext"></span>';
    el.firstChild.textContent = base;
    el.lastChild.textContent = ext;
    el.title = '';
  });

  CH.setFileProgress = (chip, pct) => {
    chip.classList.remove('is-failed');
    chip.classList.toggle('is-uploading', pct < 100);
    chip.style.setProperty('--p', `${pct}%`);
    const meta = chip.querySelector('.ch-file-meta');
    if (pct < 100) {
      chip.setAttribute('role', 'progressbar');
      chip.setAttribute('aria-valuenow', String(Math.round(pct)));
      if (meta) meta.textContent = `${Math.round(pct)}%`;
    } else {
      const was = chip.hasAttribute('role');
      chip.removeAttribute('role');
      chip.removeAttribute('aria-valuenow');
      if (!meta) return;
      if (!was) { meta.textContent = chip.dataset.size || ''; return; }
      /* Done: a check is drawn with the word, then the size comes back. */
      clearTimeout(chip._chDone);
      meta.innerHTML = `<span class="ch-file-done">${CH.icon('check', 13, 'ch-m-draw')}已上传</span>`;
      chip._chDone = setTimeout(() => {
        meta.textContent = chip.dataset.size || '';
        meta.classList.remove('ch-m-swap');
        void meta.offsetWidth;
        meta.classList.add('ch-m-swap');
      }, 1400);
    }
  };

  CH.setFileFailed = (chip, reason) => {
    chip.classList.remove('is-uploading');
    chip.classList.add('is-failed');
    chip.removeAttribute('role');
    const meta = chip.querySelector('.ch-file-meta');
    if (meta) meta.textContent = '上传失败';
    let hint = chip.nextElementSibling?.matches?.('.ch-tooltip') ? chip.nextElementSibling : null;
    if (!hint) {
      hint = document.createElement('span');
      hint.className = 'ch-tooltip';
      hint.id = CH.uid('file');
      hint.setAttribute('popover', 'hint');
      chip.after(hint);
    }
    hint.textContent = reason;
    const retry = chip.querySelector('.ch-file-retry');
    if (retry) { retry.setAttribute('interestfor', hint.id); CH.wireHints(chip.parentElement); }
  };

  document.addEventListener('click', (e) => {
    const btn = e.target.closest?.('.ch-file-remove');
    if (!btn) return;
    const chip = btn.closest('.ch-file');
    const item = chip.closest('li') || chip;
    const name = chip.querySelector('.ch-file-name')?.textContent.trim() || '';
    if (!chip.dispatchEvent(new CustomEvent('ch-file-remove', { bubbles: true, cancelable: true, detail: { name } }))) return;
    const all = [...(item.parentElement?.querySelectorAll('.ch-file-remove') || [])];
    const next = all[all.indexOf(btn) + 1] || all[all.indexOf(btn) - 1];
    const done = () => { item.remove(); next?.focus(); CH.announce(`已移除 ${name}`); };
    if (!CH.motionOK()) return done();
    const css = getComputedStyle(document.documentElement);
    chip.animate(
      [{ opacity: 1, transform: 'scale(1)', width: `${chip.offsetWidth}px` }, { opacity: 0, transform: `scale(${css.getPropertyValue('--pop-scale').trim() || 1})`, width: '0px', paddingLeft: '0px', paddingRight: '0px', marginRight: '-8px' }],
      { duration: ms('--dur-base') * 0.67, easing: css.getPropertyValue('--ease-exit').trim(), fill: 'forwards' },
    ).finished.then(done, done);
  });
})();
