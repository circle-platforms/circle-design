/* Demo: a click makes a place current in place; a content place opens its spaces, the others close. A space or a
   folder becomes current among its peers. The search field opens no page here. */
(() => {
  const SUB = `<div class="ch-nav-sub is-entering" aria-label="空间"><a class="ch-nav-subitem" href="#" aria-current="page">全部<span class="ch-nav-count">{all}</span></a><a class="ch-nav-subitem" href="#">我的<span class="ch-nav-count">{mine}</span></a><a class="ch-nav-subitem" href="#">公共空间<span class="ch-nav-count">{team}</span></a></div>`;
  const COUNTS = { knowledge: ['1,296', '86', '1,198'], workflows: ['22', '4', '18'], skills: ['9', '2', '7'] };
  CH.init('[data-g-nav]', (box) => {
    box.addEventListener('submit', (e) => e.preventDefault());
    box.addEventListener('click', (e) => {
      const a = e.target.closest('a');
      if (!a || !box.contains(a)) return;
      e.preventDefault();
      if (a.classList.contains('ch-nav-item')) {
        if (a.hasAttribute('aria-current')) return;
        const list = a.closest('.ch-nav-list');
        for (const x of list.querySelectorAll(':scope > .ch-nav-item')) x.removeAttribute('aria-current');
        for (const s of list.querySelectorAll(':scope > .ch-nav-sub')) s.remove();
        a.setAttribute('aria-current', 'page');
        /* The page takes the colour of its area, as the console's frame does. */
        for (const c of ['area-knowledge', 'area-workflow', 'area-task']) box.classList.toggle(c, a.classList.contains(c));
        const n = COUNTS[a.dataset.place];
        if (n) a.insertAdjacentHTML('afterend', SUB.replace('{all}', n[0]).replace('{mine}', n[1]).replace('{team}', n[2]));
      } else if (a.classList.contains('ch-nav-subitem')) {
        const group = a.parentElement;
        for (const x of group.querySelectorAll(':scope > .ch-nav-subitem')) x.removeAttribute('aria-current');
        a.setAttribute('aria-current', 'page');
      }
    });
  });
  /* ⌘K inside this demo puts the caret in its field, as the console does; the gallery keeps the key elsewhere. */
  CH.init('[data-g-nav-find]', (box) => {
    const input = box.querySelector('input');
    const say = box.querySelector('[data-g-nav-say]');
    box.addEventListener('pointerdown', (e) => { if (!e.target.closest('input')) requestAnimationFrame(() => box.focus()); });
    box.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); input.focus(); input.select(); say.textContent = '输入关键词，回车打开搜索页'; }
    });
    box.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = input.value.trim();
      say.textContent = q ? `打开搜索页：“${q}”的查找结果` : '先输入关键词';
      say.classList.remove('ch-m-swap'); void say.offsetWidth; say.classList.add('ch-m-swap');
    });
  });
})();
