/* Demo: the page's answer to a compare request — the changed entries and paths, prepared in the markup. */
CH.init('[data-g-versions]', (box) => {
  const panel = box.querySelector('[data-g-versions-panel]');
  const range = box.querySelector('[data-g-vh-range]');
  const list = box.querySelector('[data-g-vh-changes]');
  box.addEventListener('ch-versions-compare', (e) => {
    const [a, b] = e.detail.items;
    const older = a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? b : a;
    const newer = older === a ? b : a;
    range.textContent = `从 ${older.dataset.gVhName} 到 ${newer.dataset.gVhName}`;
    panel.hidden = false;
    list.classList.remove('is-swapping');
    void list.offsetWidth;
    list.classList.add('is-swapping');
    panel.querySelector('.ch-versions-compare-title').focus();
    CH.announce(`已比较 ${older.dataset.gVhName} 和 ${newer.dataset.gVhName}：${list.children.length} 处变化`);
  });
  /* ch:replay is sent from the stage, an ancestor: listen on the document and check it is ours. */
  document.addEventListener('ch:replay', (e) => {
    if (!e.target.contains(box)) return;
    panel.hidden = true;
    for (const c of box.querySelectorAll('.ch-versions-pick input')) { c.checked = false; c.dispatchEvent(new Event('change', { bubbles: true })); }
  });
});
