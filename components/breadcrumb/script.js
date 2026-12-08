/* icons: folder */
/* Breadcrumbs that collapse: when the line does not fit, the middle levels move into the "…" menu,
   keeping the first level and the last two. Re-fits whenever the width changes. */
CH.init('.ch-crumbs[data-collapse]', (nav) => {
  const list = nav.querySelector('.ch-crumbs-list');
  if (!list) return;
  const levels = [...list.querySelectorAll(':scope > .ch-crumbs-item')];
  if (levels.length < 4) return;
  const menuId = CH.uid('crumbs-menu');
  const more = document.createElement('li');
  more.className = 'ch-crumbs-item';
  more.hidden = true;
  more.innerHTML = `<button type="button" class="ch-crumbs-more" commandfor="${menuId}" command="toggle-popover" aria-expanded="false">…</button><div class="ch-float ch-crumbs-menu" popover id="${menuId}"></div>`;
  levels[0].after(more);
  const btn = more.querySelector('button');
  const menu = more.querySelector('[popover]');
  menu.addEventListener('toggle', (e) => btn.setAttribute('aria-expanded', String(e.newState === 'open')));

  const fit = () => {
    for (const l of levels) l.hidden = false;
    more.hidden = true;
    const hidden = [];
    list.classList.add('is-measuring');
    for (let i = 1; i < levels.length - 2 && list.scrollWidth > list.clientWidth + 1; i++) {
      levels[i].hidden = true;
      hidden.push(levels[i]);
      more.hidden = false;
    }
    list.classList.remove('is-measuring');
    menu.replaceChildren(...hidden.map((l) => {
      const a = l.querySelector('a');
      const item = document.createElement('a');
      item.href = a?.getAttribute('href') || '#';
      item.innerHTML = CH.icon('folder', 14);
      item.append(document.createTextNode(a?.textContent.trim() || l.textContent.trim()));
      return item;
    }));
    btn.setAttribute('aria-label', `显示被收起的 ${hidden.length} 层`);
  };
  new ResizeObserver(() => requestAnimationFrame(fit)).observe(nav);
  fit();
});

/* Any "…" button keeps aria-expanded in step with its menu, whoever opens or closes it. */
CH.init('.ch-crumbs-more[commandfor]', (btn) => {
  const menu = document.getElementById(btn.getAttribute('commandfor'));
  menu?.addEventListener('toggle', (e) => btn.setAttribute('aria-expanded', String(e.newState === 'open')));
});
