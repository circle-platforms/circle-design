// What a product's page must be made of to be drawn with the library (#12): the classes each component owns, the
// classes every component may use, the third-party widgets drawn inside components, and the tokens. lint.mjs checks
// the library against these; pack.mjs writes them to dist/conformance.json for lib/audit.ts to check a page with.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, builtIds, loadComponent, cssFor, workbenchSheet } from './render.mjs';

// Classes any component may use: motion, the icon, shared text styles, status dots, the brand marks and the areas.
export const SHARED = new Set(['ch-gradtext', 'ch-m-rise', 'ch-m-pop', 'ch-m-swap', 'ch-m-emph', 'ch-m-grow-y', 'ch-m-grow-x', 'ch-m-drawline', 'ch-m-fade', 'ch-m-flash', 'ch-m-stagger', 'ch-m-sheen', 'ch-m-pulse', 'ch-m-blip', 'ch-m-draw', 'ch-i', 'ch-meta', 'ch-mono', 'ch-num', 'ch-time', 'ch-visually-hidden', 'ch-dot', 'ch-dot--pass', 'ch-dot--fail', 'ch-dot--warn', 'ch-dot--info', 'ch-dot--pending', 'ch-float', 'ch-mark', 'ch-mark--circle', 'ch-mark--hub', 'ch-mark--packs', 'ch-mark--doc', 'ch-hubmark', 'ch-logo', 'ch-spinning', 'ch-replaying', 'area-knowledge', 'area-workflow', 'area-task', 'area-alert']);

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
export const THIRD_PARTY_PREFIXES = ['monaco-', 'codicon', 'xterm', 'suggest-widget', 'shadow-root-host', 'tml-'];

// Boxes a component clips on purpose, by selector: the text they hide is shown another way, so a page check does not
// call it cut off. Each one is the component's own rule, written here as its style.css writes it.
//   code-block: a long block shows its first twelve lines, above the bar that opens the rest
export const INTENDED_CLIPS = ['.ch-code.is-clipped .ch-code-body'];

// A style sheet's class names, as lint.mjs reads them: no comments, no url(), and nothing inside :not(), which names a
// class a rule leaves alone.
const sheetClasses = (css) => {
  const plain = css.replace(/url\([^)]*\)/g, 'url()').replace(/\/\*[\s\S]*?\*\//g, '').replace(/:not\((?:[^()]|\([^()]*\))*\)/g, '');
  return [...plain.matchAll(/\.(ch-[a-z0-9-]+)/g)].map((match) => match[1]);
};

// The foundation's own classes (ch-running-text, ch-nowrap, ch-input…), read from its sheets as lint.mjs reads them.
export function foundationClasses() {
  const found = new Set();
  for (const file of ['base.css', 'elements.css', 'vars.css', 'workbench-elements.css']) for (const name of sheetClasses(readFileSync(join(ROOT, 'foundation', file), 'utf8'))) found.add(name);
  return found;
}

// The class names a component's code writes or looks for: whole names in the string literals of its markup functions
// (markup.ts) and of its behaviour (script.js, which builds parts such as the JSON view's tree and finds parts such as
// the filter chip's text by class). A name made at run time (`ch-badge--${tone}`) is left out here; its forms are in
// the style sheet.
const codeClasses = (id) => {
  const names = [];
  for (const name of ['markup.ts', 'script.js']) {
    const file = join(ROOT, 'components', id, name);
    if (!existsSync(file)) continue;
    const code = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    for (const match of code.matchAll(/(?<![\w-])ch-[a-z0-9]+(?:-+[a-z0-9]+)*(?![\w-]|\$\{)/g)) names.push(match[0]);
  }
  return names;
};

// The component a class belongs to: the one whose block (meta.classes) is the longest that names it or starts it.
function owners() {
  const blocks = new Map();
  for (const id of builtIds()) for (const block of loadComponent(id)?.meta?.classes || []) blocks.set(block, id);
  return (name) => {
    let best = null;
    for (const [block, id] of blocks) if ((name === block || name.startsWith(block + '-')) && (!best || block.length > best[0].length)) best = [block, id];
    return best?.[1] ?? null;
  };
}

// Every class a component owns, written out: its blocks, and each of its own classes its style.css and skin.css name
// and its markup functions and script write or look for. A product's page may use these and no others of the
// component's: a name the page makes up from a block (ch-card-mine) is not the library's. Another component's class
// that a sheet composes with is that component's, listed under it.
function componentClasses() {
  const ownerOf = owners();
  const out = new Map();
  for (const id of builtIds()) {
    const c = loadComponent(id);
    if (!c) continue;
    const names = [...(c.meta?.classes || []), ...sheetClasses(c.css), ...sheetClasses(c.skin), ...codeClasses(id)];
    out.set(id, new Set(names.filter((name) => ownerOf(name) === id)));
  }
  return out;
}

// The colour tokens as light and dark pairs, a token named in braces ({brand-blue}) replaced by that token's value in
// the same theme, so the page check can resolve each pair for the scheme the page uses.
function colorPairs(tokens) {
  const values = new Map(tokens.color.tokens.map((token) => [token.name, token.value]));
  const resolve = (value, theme, name) => {
    for (let depth = 0; value.includes('{'); depth++) {
      if (depth > 8) throw Error(`tokens.json: ${name} (${theme}) refers in a circle`);
      value = value.replace(/\{([a-z0-9-]+)\}/g, (_, ref) => {
        const target = values.get(ref)?.[theme];
        if (typeof target !== 'string') throw Error(`tokens.json: ${name} (${theme}) refers to ${ref}, which has no ${theme} value`);
        return target;
      });
    }
    return value;
  };
  const pairs = [];
  for (const token of tokens.color.tokens) {
    const { light, dark } = token.value ?? {};
    if (typeof light === 'string' && typeof dark === 'string') pairs.push({ light: resolve(light, 'light', token.name), dark: resolve(dark, 'dark', token.name) });
  }
  return pairs;
}

const products = ['workbench', 'console'];
const productIds = (product) => JSON.parse(readFileSync(join(ROOT, 'products', `${product}.json`), 'utf8')).components;

// The colour expressions a style sheet writes: each color-mix() of tokens (an outer one whole, the ones inside it with it),
// as written, its spaces made one. The page check resolves them in an element's own context, where its custom
// properties and its colour scheme are, and takes what they come to as the library's colours: lint.mjs forbids literal
// colours in a sheet, not a mix of tokens.
export function colorExpressions(css) {
  const plain = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const found = new Set();
  for (let at = plain.indexOf('color-mix('); at >= 0; at = plain.indexOf('color-mix(', at)) {
    let depth = 0;
    let end = at + 'color-mix'.length;
    for (; end < plain.length; end++) {
      if (plain[end] === '(') depth++;
      else if (plain[end] === ')' && --depth === 0) break;
    }
    found.add(plain.slice(at, end + 1).replace(/\s+/g, ' '));
    at = end;
  }
  return [...found].sort();
}
const productSheet = (product) => (product === 'workbench' ? workbenchSheet(productIds(product)) : cssFor(productIds(product)));

/** The data dist/conformance.json holds. */
export function conformance() {
  const owned = componentClasses();
  const classesOf = (ids) => [...new Set(ids.flatMap((id) => [...(owned.get(id) ?? [])]))].sort();
  const tokens = JSON.parse(readFileSync(join(ROOT, 'tokens.json'), 'utf8'));
  return {
    version: 1,
    products: Object.fromEntries(products.map((product) => [product, { classes: classesOf(productIds(product)), colorExpressions: colorExpressions(productSheet(product)) }])),
    classes: classesOf(builtIds()),
    colorExpressions: colorExpressions(cssFor(builtIds())),
    shared: [...new Set([...SHARED, ...foundationClasses()])].sort(),
    thirdParty: [...THIRD_PARTY.keys()].sort(),
    thirdPartyPrefixes: THIRD_PARTY_PREFIXES,
    intendedClips: INTENDED_CLIPS,
    tokens: {
      colors: colorPairs(tokens),
      radii: tokens.radius.tokens.map((token) => token.value),
      fonts: [...Object.values(tokens.type.families), ...tokens.type.codeFonts.map((font) => font.stack)].flatMap((stack) => stack.split(',').map((name) => name.trim().replace(/^['"]|['"]$/g, ''))).filter((name, i, all) => all.indexOf(name) === i),
    },
  };
}
