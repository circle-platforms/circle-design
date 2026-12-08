/* Line illustrations for empty, error and first-run states.
   CH.illo(name, { size, label }) returns the SVG; <span class="ch-illo-slot" data-illo="name" data-size="sm"> is filled on load.
   Strokes carry pathLength="1" so every line draws in at the same pace whatever its real length. */
(() => {
  const line = (d, cls = '') => `<path class="ch-illo-line${cls ? ' ' + cls : ''}" pathLength="1" d="${d}"/>`;
  const faint = (d, cls = '') => line(d, `ch-illo-faint${cls ? ' ' + cls : ''}`);
  const ring = (cx, cy, r, cls = '') => `<circle class="ch-illo-line${cls ? ' ' + cls : ''}" pathLength="1" cx="${cx}" cy="${cy}" r="${r}"/>`;
  const accent = (d) => `<path class="ch-illo-accent" d="${d}"/>`;

  const ART = {
    'no-sessions': ['没有会话', [
      accent('M61 56 H93 A9 9 0 0 1 102 65 V69 A9 9 0 0 1 93 78 L96 84 L86 78 H61 A9 9 0 0 1 52 69 V65 A9 9 0 0 1 61 56 Z'),
      line('M28 12 H60 A10 10 0 0 1 70 22 V36 A10 10 0 0 1 60 46 H38 L29 53 V46 H28 A10 10 0 0 1 18 36 V22 A10 10 0 0 1 28 12 Z'),
      faint('M30 25 H56', 'ch-illo-2'),
      faint('M30 33 H48', 'ch-illo-2'),
      line('M61 56 H93 A9 9 0 0 1 102 65 V69 A9 9 0 0 1 93 78 L96 84 L86 78 H61 A9 9 0 0 1 52 69 V65 A9 9 0 0 1 61 56 Z', 'ch-illo-2'),
      '<g class="ch-illo-dots"><circle cx="68" cy="67" r="1.6"/><circle cx="77" cy="67" r="1.6"/><circle cx="86" cy="67" r="1.6"/></g>',
    ]],
    'no-results': ['没有结果', [
      accent('M42 50 L46 58 H74 L78 50 Z'),
      line('M20 50 L32 22 H88 L100 50 V70 A6 6 0 0 1 94 76 H26 A6 6 0 0 1 20 70 Z'),
      line('M20 50 H42 L46 58 H74 L78 50 H100', 'ch-illo-2'),
      faint('M60 6 V13', 'ch-illo-3'),
      faint('M46 9 L49 14', 'ch-illo-3'),
      faint('M74 9 L71 14', 'ch-illo-3'),
    ]],
    offline: ['无法连接', [
      '<circle class="ch-illo-accent" cx="60" cy="38" r="11"/>',
      line('M18 26 H42 A4 4 0 0 1 46 30 V46 A4 4 0 0 1 42 50 H18 A4 4 0 0 1 14 46 V30 A4 4 0 0 1 18 26 Z'),
      line('M30 50 V58 M24 58 H36'),
      line('M79 20 H101 A5 5 0 0 1 106 25 V59 A5 5 0 0 1 101 64 H79 A5 5 0 0 1 74 59 V25 A5 5 0 0 1 79 20 Z'),
      faint('M74 35 H106 M74 50 H106', 'ch-illo-2'),
      faint('M80 27.5 H86 M80 42.5 H86 M80 57 H86', 'ch-illo-2'),
      line('M46 38 H53 M53 34 V42', 'ch-illo-2'),
      line('M74 42 H67 M67 38 V46', 'ch-illo-2'),
      line('M61 30 L57 38 H63 L59 46', 'ch-illo-flicker'),
      faint('M12 70 H108', 'ch-illo-3'),
    ]],
    'no-access': ['没有权限', [
      accent('M74 46 H98 A4 4 0 0 1 102 50 V70 A4 4 0 0 1 98 74 H74 A4 4 0 0 1 70 70 V50 A4 4 0 0 1 74 46 Z'),
      line('M26 14 H50 L62 26 V70 A4 4 0 0 1 58 74 H26 A4 4 0 0 1 22 70 V18 A4 4 0 0 1 26 14 Z'),
      line('M50 14 V26 H62'),
      faint('M30 36 H54 M30 44 H54 M30 52 H46', 'ch-illo-2'),
      line('M74 46 V38 A12 12 0 0 1 98 38 V46', 'ch-illo-2'),
      line('M74 46 H98 A4 4 0 0 1 102 50 V70 A4 4 0 0 1 98 74 H74 A4 4 0 0 1 70 70 V50 A4 4 0 0 1 74 46 Z', 'ch-illo-2'),
      ring(86, 58, 3, 'ch-illo-3'),
      line('M86 61 V66', 'ch-illo-3'),
    ]],
    'all-passed': ['全部通过', [
      accent('M54 11 H66 A3 3 0 0 1 69 14 V18 A3 3 0 0 1 66 21 H54 A3 3 0 0 1 51 18 V14 A3 3 0 0 1 54 11 Z'),
      line('M70 16 H82 A6 6 0 0 1 88 22 V74 A6 6 0 0 1 82 80 H38 A6 6 0 0 1 32 74 V22 A6 6 0 0 1 38 16 H50'),
      line('M54 11 H66 A3 3 0 0 1 69 14 V18 A3 3 0 0 1 66 21 H54 A3 3 0 0 1 51 18 V14 A3 3 0 0 1 54 11 Z'),
      line('M41 36 L44.5 39.5 L51 33', 'ch-illo-2'),
      line('M41 50 L44.5 53.5 L51 47', 'ch-illo-3'),
      line('M41 64 L44.5 67.5 L51 61', 'ch-illo-4'),
      faint('M57 36 H78', 'ch-illo-2'),
      faint('M57 50 H74', 'ch-illo-3'),
      faint('M57 64 H76', 'ch-illo-4'),
    ]],
    upload: ['上传', [
      accent('M48 24 H64 L74 34 V62 A4 4 0 0 1 70 66 H48 A4 4 0 0 1 44 62 V28 A4 4 0 0 1 48 24 Z'),
      '<path class="ch-illo-dash" d="M26 12 H94 A10 10 0 0 1 104 22 V68 A10 10 0 0 1 94 78 H26 A10 10 0 0 1 16 68 V22 A10 10 0 0 1 26 12 Z"/>',
      line('M48 24 H64 L74 34 V62 A4 4 0 0 1 70 66 H48 A4 4 0 0 1 44 62 V28 A4 4 0 0 1 48 24 Z'),
      line('M64 24 V34 H74'),
      line('M59 56 V41', 'ch-illo-2'),
      line('M53 47 L59 41 L65 47', 'ch-illo-3'),
    ]],
    'search-empty': ['搜索无结果', [
      '<circle class="ch-illo-accent" cx="82" cy="42" r="14"/>',
      line('M24 14 H50 L60 24 V70 A4 4 0 0 1 56 74 H24 A4 4 0 0 1 20 70 V18 A4 4 0 0 1 24 14 Z'),
      line('M50 14 V24 H60'),
      faint('M28 34 H52 M28 42 H48 M28 50 H52 M28 58 H42', 'ch-illo-2'),
      ring(82, 42, 14, 'ch-illo-2'),
      line('M92 52 L102 62', 'ch-illo-2'),
      line('M76 42 H88', 'ch-illo-3'),
    ]],
    waiting: ['等待中', [
      accent('M50 78 C52 70 57 66 60 66 C63 66 68 70 70 78 Z'),
      '<path class="ch-illo-tint" d="M52 25 C55 29 58 30 60 30 C62 30 65 29 68 25 Z"/>',
      line('M40 12 H80 M40 78 H80'),
      line('M44 12 C44 30 57 36 57 45 C57 54 44 60 44 78', 'ch-illo-2'),
      line('M76 12 C76 30 63 36 63 45 C63 54 76 60 76 78', 'ch-illo-2'),
      '<path class="ch-illo-grain" d="M60 47 V64"/>',
    ]],
  };

  CH.illoNames = Object.fromEntries(Object.entries(ART).map(([k, v]) => [k, v[0]]));
  CH.illo = (name, { size = '', label = '' } = {}) => {
    const art = ART[name];
    if (!art) { console.warn('[CH] no illustration', name); return ''; }
    const a11y = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"';
    return `<svg class="ch-illo${size ? ' ch-illo--' + size : ''}" viewBox="0 0 120 90" ${a11y} focusable="false">${art[1].join('')}</svg>`;
  };
  CH.init('[data-illo]', (slot) => {
    slot.innerHTML = CH.illo(slot.dataset.illo, { size: slot.dataset.size || '', label: slot.dataset.label || '' });
    /* "All passed" earns a few sparkles once its checks are drawn. */
    if (slot.dataset.illo === 'all-passed' && !slot.hasAttribute('data-twinkle')) {
      CH.inView(slot, () => setTimeout(() => { if (typeof CH.twinkle === 'function') CH.twinkle(slot, { count: 4 }); }, CH.dur('dur-grow') * 1.4));
    }
  });
})();
