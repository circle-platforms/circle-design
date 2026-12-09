/* icons: plug */
/* CH.clientMark(name): an SVG pixel mark derived from the client's own name. 5 × 5 cells, mirrored left to right,
   two greys. The same name always draws the same mark, whatever its case; Circle (also its OAuth name, "Circle on <host>")
   draws its ring; 客户端, the name of a client that reported none, draws a plug. */
(() => {
  const hash = (s) => {
    let h = 0x811c9dc5;
    for (const ch of s) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
    return h >>> 0;
  };
  CH.clientMark = (name) => {
    const n = String(name || '').trim();
    if (!n || n === '客户端') return CH.icon('plug', 14);
    if (/^circle(?: on .+)?$/i.test(n)) return '<span class="ch-logo" aria-hidden="true"></span>';
    const h = hash(n.toLowerCase());
    const h2 = hash(`${n.toLowerCase()}·mark`);
    const bit = (v, i) => (v >>> (i % 32)) & 1;
    const cells = [];
    let count = 0;
    for (let y = 0; y < 5; y++) {
      const row = [];
      for (let x = 0; x < 3; x++) {
        const i = y * 3 + x;
        const on = bit(h, i) | (bit(h2, i + 15) & bit(h, i + 17));
        row.push(on ? (bit(h2, i) ? 'is-on' : 'is-half') : '');
        if (on) count += x === 2 ? 1 : 2;
      }
      cells.push([row[0], row[1], row[2], row[1], row[0]]);
    }
    if (count < 9) for (const row of cells) row[2] = row[2] || 'is-on';
    let rects = '';
    cells.forEach((row, y) => row.forEach((c, x) => { if (c) rects += `<rect class="${c}" x="${0.8 + x}" y="${0.8 + y}" width="1" height="1" rx=".18"/>`; }));
    return `<svg viewBox="0 0 6.6 6.6" aria-hidden="true" focusable="false">${rects}</svg>`;
  };
  CH.init('[data-client-mark]', (el) => {
    el.innerHTML = CH.clientMark(el.dataset.clientMark);
    if (!el.hasAttribute('aria-label')) el.setAttribute('aria-hidden', 'true');
    /* Large marks build themselves pixel by pixel, from the middle column outwards, when first seen. */
    if (!el.matches('.ch-client-mark--24, .ch-client-mark--32, .ch-client-mark--40')) return;
    for (const r of el.querySelectorAll('rect')) {
      const x = Number(r.getAttribute('x')) - 2.8, y = Number(r.getAttribute('y')) - 0.8;
      r.style.setProperty('--i', String(Math.round(Math.abs(x) * 2 + y)));
    }
    if (!CH.motionOK()) return;
    el.classList.add('is-pending');
    CH.inView(el, () => { el.classList.remove('is-pending'); el.classList.add('is-reveal'); });
  });
})();
