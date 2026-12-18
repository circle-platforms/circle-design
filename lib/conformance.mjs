// What a product's page must be made of to be drawn with the library (#12): the classes each component owns, the
// classes every component may use, the third-party widgets drawn inside components, and the tokens. lint.mjs checks
// the library against these; pack.mjs writes them to dist/conformance.json for lib/audit.ts to check a page with.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, builtIds, loadComponent } from './render.mjs';

// Classes any component may use: motion, the icon, shared text styles, status dots, the brand marks and the areas.
export const SHARED = new Set(['ch-gradtext', 'ch-m-rise', 'ch-m-pop', 'ch-m-swap', 'ch-m-emph', 'ch-m-grow-y', 'ch-m-grow-x', 'ch-m-drawline', 'ch-m-fade', 'ch-m-flash', 'ch-m-stagger', 'ch-m-sheen', 'ch-m-pulse', 'ch-m-blip', 'ch-m-draw', 'ch-i', 'ch-meta', 'ch-mono', 'ch-num', 'ch-time', 'ch-visually-hidden', 'ch-dot', 'ch-dot--pass', 'ch-dot--fail', 'ch-dot--warn', 'ch-dot--info', 'ch-dot--pending', 'ch-float', 'ch-logo', 'ch-hubmark', 'ch-spinning', 'ch-replaying', 'area-knowledge', 'area-workflow', 'area-task', 'area-alert']);

// A component's skin (skin.css) is how it draws a third-party widget a product puts inside it, whose own rules are
// unlayered: the workbench's sheet ends with the skins, outside its layers, so they can win. Each selector starts from
// one of the component's own classes; the only other classes a skin may name are the widgets' own, listed here one by
// one with what they are. A name not listed is an error, and style.css never takes these.
export const THIRD_PARTY = new Map([
  ['shadow-root-host', "Monaco: the element whose shadow root holds the editor's context menu"],
  ['suggest-widget', "Monaco: the editor's suggest list"],
  ['xterm', 'xterm: the terminal'],
  ['xterm-helper-textarea', 'xterm: the textarea that takes the keyboard'],
  ['xterm-viewport', 'xterm: the scrolling viewport behind the rows'],
]);

// The widgets themselves draw everything under these: a page check judges the component around them, not them.
export const THIRD_PARTY_PREFIXES = ['monaco-', 'codicon', 'xterm', 'suggest-widget', 'shadow-root-host'];

// The foundation's own classes (ch-running-text, ch-nowrap, ch-input…), read from its sheets as lint.mjs reads them.
export function foundationClasses() {
  const found = new Set();
  for (const file of ['base.css', 'elements.css', 'vars.css', 'workbench-elements.css']) {
    const css = readFileSync(join(ROOT, 'foundation', file), 'utf8').replace(/url\([^)]*\)/g, 'url()').replace(/\/\*[\s\S]*?\*\//g, '').replace(/:not\((?:[^()]|\([^()]*\))*\)/g, '');
    for (const [, name] of css.matchAll(/\.(ch-[a-z0-9-]+)/g)) found.add(name);
  }
  return found;
}

const products = ['workbench', 'console'];
const productIds = (product) => JSON.parse(readFileSync(join(ROOT, 'products', `${product}.json`), 'utf8')).components;

/** The data dist/conformance.json holds. */
export function conformance() {
  const classesOf = (ids) => [...new Set(ids.flatMap((id) => loadComponent(id)?.meta?.classes || []))].sort();
  const tokens = JSON.parse(readFileSync(join(ROOT, 'tokens.json'), 'utf8'));
  const colors = { dark: [], light: [] };
  for (const token of tokens.color.tokens) for (const theme of ['dark', 'light']) if (typeof token.value?.[theme] === 'string') colors[theme].push(token.value[theme]);
  return {
    version: 1,
    products: Object.fromEntries(products.map((product) => [product, { classes: classesOf(productIds(product)) }])),
    classes: classesOf(builtIds()),
    shared: [...new Set([...SHARED, ...foundationClasses()])].sort(),
    thirdParty: [...THIRD_PARTY.keys()].sort(),
    thirdPartyPrefixes: THIRD_PARTY_PREFIXES,
    tokens: {
      colors,
      radii: tokens.radius.tokens.map((token) => token.value),
      fonts: Object.values(tokens.type.families).flatMap((stack) => stack.split(',').map((name) => name.trim().replace(/^['"]|['"]$/g, ''))).filter((name, i, all) => all.indexOf(name) === i),
    },
  };
}
