/* icons: circle-alert */
/* Switches: refuse changes on aria-disabled ones; CH.saveSwitch runs a save that may fail and then slides back. */
document.addEventListener('click', (e) => {
  if (e.target.closest?.('.ch-switch')?.querySelector('.ch-switch-ctl[aria-disabled="true"]')) e.preventDefault();
}, true);
document.addEventListener('keydown', (e) => {
  if (e.key === ' ' && e.target.matches?.('.ch-switch-ctl[aria-disabled="true"]')) e.preventDefault();
}, true);

/* CH.saveSwitch(input, save): the thumb has already moved; while save() runs the row says 正在保存.
   save() resolves to nothing on success, or rejects with the reason to show; on failure the switch slides back. */
CH.saveSwitch = async (input, save) => {
  const row = input.closest('.ch-switch');
  const state = row?.querySelector('.ch-switch-state');
  const box = row?.parentElement;
  const name = row?.querySelector('.ch-switch-label')?.textContent.trim() || '设置';
  box?.querySelector(':scope > .ch-switch-error')?.remove();
  row?.setAttribute('aria-busy', 'true');
  if (state) { state.hidden = false; state.textContent = '正在保存'; }
  try {
    await save(input.checked);
    if (state) state.hidden = true;
    CH.announce(`${name}：已${input.checked ? '打开' : '关闭'}`);
  } catch (err) {
    input.checked = !input.checked;
    if (state) state.hidden = true;
    const msg = document.createElement('p');
    msg.className = 'ch-switch-error ch-m-fade';
    msg.innerHTML = CH.icon('circle-alert', 13);
    msg.append(String(err?.message || err));
    row.after(msg);
    CH.announce(`${name}没有保存：${err?.message || err}`);
  } finally {
    row?.removeAttribute('aria-busy');
  }
};
