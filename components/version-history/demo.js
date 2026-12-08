/* Demo: the page's answer to a compare request — here the result is prepared in the markup. */
CH.init('[data-g-versions]', (box) => {
  const panel = box.querySelector('[data-g-versions-panel]');
  box.addEventListener('ch-versions-compare', (e) => {
    const [a, b] = e.detail.items;
    const older = a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? b : a;
    const newer = older === a ? b : a;
    const label = (item) => item.querySelector('.ch-versions-who')?.textContent.replace(/ · [^·]+ · /, ' · ') || '';
    box.querySelector('[data-g-vh-side="a"]').textContent = label(older);
    box.querySelector('[data-g-vh-side="b"]').textContent = label(newer);
    panel.hidden = false;
    const sides = panel.querySelector('.ch-versions-sides');
    sides.classList.remove('is-swapping');
    void sides.offsetWidth;
    sides.classList.add('is-swapping');
    panel.querySelector('.ch-versions-compare-title').focus();
  });
  /* ch:replay is sent from the stage, an ancestor: listen on the document and check it is ours. */
  document.addEventListener('ch:replay', (e) => {
    if (!e.target.contains(box)) return;
    panel.hidden = true;
    for (const c of box.querySelectorAll('.ch-versions-pick input')) { c.checked = false; c.dispatchEvent(new Event('change', { bubbles: true })); }
  });
});
