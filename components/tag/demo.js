/* Demo: put the removed tags back on replay. */
CH.init('[data-g-tag-edit]', (box) => {
  const list = box.querySelector('[data-g-tag-list]');
  const original = list.innerHTML;
  box.addEventListener('ch:replay', () => { list.innerHTML = original; });
});
