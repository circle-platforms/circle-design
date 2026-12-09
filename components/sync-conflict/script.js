/* Resolving a conflict. Choosing another candidate loads its text (from <template data-ch-conflict-candidate="value">)
   into the content box, swapping in through a blur. "检查更改" sends ch-conflict-check (detail.candidate, detail.text)
   and stays busy until the page calls CH.conflictPreview(box, {title, text}); the button then reads "确认替换" and
   sends ch-conflict-confirm. CH.conflictEdit(box) goes back to editing; a dialog starts over each time it closes. */
(() => {
  const parts = (box) => ({
    edit: box.querySelector('.ch-conflict-edit'),
    text: box.querySelector('.ch-conflict-edit textarea'),
    pick: box.querySelector('.ch-conflict-edit select'),
    preview: box.querySelector('.ch-conflict-preview'),
    done: box.querySelector('.ch-conflict-done'),
    go: box.querySelector('[data-ch-conflict-go]'),
  });
  const load = (box, swap) => {
    const { text, pick } = parts(box);
    const tpl = [...box.querySelectorAll('template[data-ch-conflict-candidate]')].find((t) => t.dataset.chConflictCandidate === pick.value);
    if (!tpl) return;
    text.value = tpl.content.textContent.trim();
    if (swap && CH.motionOK()) {
      const well = text.parentElement;
      well.classList.remove('ch-m-swap');
      void well.offsetWidth;
      well.classList.add('ch-m-swap');
    }
  };

  CH.conflictEdit = (box, { restart = false } = {}) => {
    const p = parts(box);
    if (restart) { p.pick.selectedIndex = 0; load(box, false); }
    p.edit.hidden = false;
    p.preview.hidden = true;
    if (p.done) p.done.hidden = true;
    p.go.hidden = false;
    p.go.removeAttribute('aria-busy');
    p.go.textContent = '检查更改';
    box.dataset.step = 'edit';
  };
  CH.conflictPreview = (box, { title, text }) => {
    const p = parts(box);
    p.preview.querySelector('.ch-conflict-preview-title').textContent = title;
    p.preview.querySelector('.ch-conflict-preview-text').textContent = text;
    p.edit.hidden = true;
    p.preview.hidden = false;
    p.go.removeAttribute('aria-busy');
    p.go.textContent = '确认替换';
    box.dataset.step = 'preview';
  };

  CH.init('[data-ch-conflict]', (box) => {
    const { text, pick, go } = parts(box);
    const send = (type) => box.dispatchEvent(new CustomEvent(type, { bubbles: true, detail: { candidate: pick.value, text: text.value } }));
    pick.addEventListener('change', () => { load(box, true); send('ch-conflict-candidate'); });
    go.addEventListener('click', () => {
      if (box.dataset.step === 'preview') { send('ch-conflict-confirm'); return; }
      go.setAttribute('aria-busy', 'true');
      go.textContent = '正在检查…';
      send('ch-conflict-check');
    });
    if (box.matches('dialog')) box.addEventListener('close', () => CH.conflictEdit(box, { restart: true }));
    if (!text.value) load(box, false);
    CH.conflictEdit(box);
  });
})();
