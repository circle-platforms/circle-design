/* Demo: filter a short list as the query changes; results take a little while, like a real lookup. */
CH.init('[data-g-search-live]', (box) => {
  const field = box.querySelector('.ch-search');
  const items = [...box.querySelectorAll('.g-search-list li')];
  for (const li of items) li.dataset.text = li.textContent;
  field.addEventListener('ch-search', (e) => {
    const q = e.detail.query;
    setTimeout(() => {
      let n = 0;
      let k = 0;
      for (const li of items) {
        const wasHidden = li.hidden;
        const t = li.dataset.text;
        const hit = !q || t.toLowerCase().includes(q.toLowerCase());
        li.hidden = !hit;
        if (hit) n++;
        /* Rows that come back rise into place one after another. */
        if (hit && wasHidden) { li.classList.remove('ch-m-rise'); void li.offsetWidth; li.style.setProperty('--i', String(k++)); li.classList.add('ch-m-rise'); }
        li.textContent = t;
        if (q && hit) {
          const i = t.toLowerCase().indexOf(q.toLowerCase());
          const mark = document.createElement('mark');
          mark.className = 'ch-search-hit';
          mark.textContent = t.slice(i, i + q.length);
          li.replaceChildren(t.slice(0, i), mark, t.slice(i + q.length));
        }
      }
      CH.searchDone(field, n, q);
    }, q ? 420 : 0);
  });
});
