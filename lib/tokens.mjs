// tokens.json → CSS custom properties. Colours resolve per element with light-dark(), so any element
// that sets color-scheme (the page, a demo stage, a forced-theme preview) gets the matching theme.
import { readFileSync } from 'node:fs';

const ref = (v) => String(v).replace(/\{([a-z0-9-]+)\}/g, 'var(--$1)');
const COLOR = /(rgba?\([^)]*\)|#[0-9a-fA-F]{3,8}\b|\{[a-z0-9-]+\})/;

// Two shadow strings with the same geometry and different colours become one value with light-dark() per colour.
function pairComposite(light, dark) {
  const a = light.split(COLOR), b = dark.split(COLOR);
  if (a.length !== b.length) throw new Error(`token shapes differ: ${light} | ${dark}`);
  return a.map((part, i) => (i % 2 ? (part === b[i] ? ref(part) : `light-dark(${ref(part)}, ${ref(b[i])})`) : part)).join('');
}

// A pixel size that moves with the base: 13px → calc(13px + var(--type-shift)). Unitless line heights stay as they are.
export const shifted = (v) => (/^[\d.]+px$/.test(String(v)) ? `calc(${v} + var(--type-shift))` : String(v));

export function loadTokens(path) { return JSON.parse(readFileSync(path, 'utf8')); }

export function tokensCss(t) {
  const out = ['/* Generated from tokens.json. Do not edit by hand. */', ':root {'];
  for (const tok of t.color.tokens) {
    const { light, dark } = tok.value;
    out.push(`  --${tok.name}: ${light === dark ? ref(light) : `light-dark(${ref(light)}, ${ref(dark)})`};`);
  }
  // Type follows one base size: --type-base (the body size by default) moves every size and line height by the same
  // number of pixels, the way the workbench's text-size setting does. A product sets --type-base; nothing else changes.
  const body = t.type.groups.flatMap((g) => g.styles).find((s) => s.name === 'body').fontSize;
  out.push(`  --type-base: ${body};`);
  out.push(`  --type-shift: calc(var(--type-base) - ${body});`);
  out.push(`  --font-sans: ${t.type.families.sans};`);
  out.push(`  --font-mono: ${t.type.families.mono};`);
  for (const g of t.type.groups) for (const s of g.styles) {
    const fam = g.family === 'mono' ? 'var(--font-mono)' : 'var(--font-sans)';
    out.push(`  --t-${s.name}: ${s.fontWeight} ${shifted(s.fontSize)}/${shifted(s.lineHeight)} ${fam};`);
    out.push(`  --t-${s.name}-ls: ${s.letterSpacing || 'normal'};`);
  }
  for (const s of t.spacing.tokens) out.push(`  --${s.name}: ${s.value};`);
  for (const s of t.radius.tokens) out.push(`  --${s.name}: ${s.value};`);
  for (const s of t.shadow.tokens) out.push(`  --${s.name}: ${pairComposite(s.value.light, s.value.dark)};`);
  for (const s of t.layout.tokens) out.push(`  --${s.name}: ${s.value};`);
  out.push('}');
  return out.join('\n') + '\n';
}
