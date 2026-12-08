/* Dialogs with data-ch-dirty-guard: once a field changes, Esc or 取消 (command="request-close") does not
   throw the edits away. The dialog stays, says so, and the discard button takes focus with that message. */
CH.init('dialog[data-ch-dirty-guard]', (dlg) => {
  let dirty = false;
  const guard = dlg.querySelector('.ch-dialog-guard');
  const discard = dlg.querySelector('[data-ch-discard]');
  const show = (on) => { guard?.classList.toggle('is-shown', on); if (discard) discard.hidden = !on; };
  dlg.addEventListener('input', () => { dirty = true; show(false); });
  dlg.addEventListener('cancel', (e) => {
    if (!dirty) return;
    e.preventDefault();
    show(true);
    discard?.focus();
  });
  discard?.addEventListener('click', () => { dirty = false; show(false); dlg.close('discard'); });
  dlg.addEventListener('close', () => {
    dirty = false;
    show(false);
    dlg.returnValue = '';
    dlg.querySelector('form')?.reset();
  });
});
