/* A citation jumps to its source block in the detail panel and lights it up once. */
document.addEventListener('click', (e) => {
  const cite = e.target.closest?.('a.ch-cite[href^="#"]');
  if (!cite || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
  const target = document.getElementById(decodeURIComponent(cite.hash.slice(1)));
  if (!target) return;
  e.preventDefault();
  const hint = document.getElementById(cite.getAttribute('interestfor'));
  if (hint?.matches?.(':popover-open')) hint.hidePopover();
  if (CH.flashSource) CH.flashSource(target);
  else { target.scrollIntoView({ block: 'nearest' }); target.focus?.({ preventScroll: true }); }
});
