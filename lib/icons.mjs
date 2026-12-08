// Lucide icons (ISC, vendor/lucide/LICENSE), kept as one table: name → the inner markup of its 24-unit SVG.
// Every icon is drawn inline: stroke follows the text colour, width from --icon-stroke.
import { readFileSync } from 'node:fs';

let table;

function load() {
  table ??= new Map(Object.entries(JSON.parse(readFileSync(new URL('../vendor/lucide/icons.json', import.meta.url), 'utf8'))));
  return table;
}

export function hasIcon(name) { return load().has(name); }
export function iconInner(name) { return load().get(name); }
export function iconNames() { return [...load().keys()].sort(); }

export function iconSvg(name, size = 16, cls = '') {
  const inner = load().get(name);
  if (!inner) return `<span class="g-missing" title="没有这个图标：${name}">?${name}</span>`;
  return `<svg class="ch-i${cls ? ' ' + cls : ''}" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${inner}</svg>`;
}
