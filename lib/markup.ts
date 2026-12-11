// The markup runtime. A component function returns a small tree built with h(); toHtml() writes it as text. The bytes
// follow the console's long-standing format: attributes in the order given, five escaped characters (' becomes &#39;),
// void elements without a slash, boolean attributes as a bare name. It refuses style attributes, event handlers and
// script or style elements, so the console's Content-Security-Policy and its no-script rule hold at the source.
// Erasable TypeScript only: Node 24 runs this file as it is.

const RAW: unique symbol = Symbol('circle-design.raw');

/** Markup that is already safe. Only raw() makes one. */
export interface Raw {
  readonly [RAW]: string;
}

export type Attr = string | number | boolean | null | undefined;
export type Attrs = Readonly<Record<string, Attr>>;

export interface El {
  readonly tag: string;
  readonly attrs: Attrs;
  readonly children: readonly Child[];
}

export type Child = El | Raw | string | number | null | undefined | false | readonly Child[];

const TAG = /^[a-z][a-z0-9-]*$/;
const NAME = /^[a-zA-Z_:][-a-zA-Z0-9_:.]*$/;
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const ENTITIES: Readonly<Record<string, string>> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ENTITIES[char]);
}

export function h(tag: string, attrs?: Attrs | null, ...children: Child[]): El {
  if (!TAG.test(tag) || tag === 'script' || tag === 'style') throw new Error(`circle-design: tag ${tag} is not allowed`);
  for (const name of Object.keys(attrs ?? {})) {
    if (!NAME.test(name) || name === 'style' || /^on/i.test(name)) throw new Error(`circle-design: attribute ${name} is not allowed`);
  }
  if (VOID.has(tag) && children.some((child) => !isEmpty(child))) throw new Error(`circle-design: <${tag}> takes no children`);
  return { tag, attrs: attrs ?? {}, children };
}

export function raw(html: string): Raw {
  return { [RAW]: html };
}

export function isRaw(value: unknown): value is Raw {
  return typeof value === 'object' && value !== null && RAW in value;
}

/** Class names joined, falsy parts left out. */
export function cx(...parts: readonly (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}

function isEmpty(child: Child): boolean {
  return child === null || child === undefined || child === false || (Array.isArray(child) && child.every(isEmpty));
}

function attrText(attrs: Attrs): string {
  let out = '';
  for (const [name, value] of Object.entries(attrs)) {
    if (value === false || value === null || value === undefined) continue;
    out += value === true ? ` ${name}` : ` ${name}="${escapeHtml(String(value))}"`;
  }
  return out;
}

/** A component's attributes: its own class first, with the caller's class added to it, then the caller's other attributes. */
export function classed(base: string, attrs?: Attrs | null): Attrs {
  const { class: extra, ...rest } = attrs ?? {};
  return { class: cx(base, typeof extra === 'string' ? extra : undefined), ...rest };
}

export function toHtml(child: Child): string {
  if (child === null || child === undefined || child === false) return '';
  if (typeof child === 'string') return escapeHtml(child);
  if (typeof child === 'number') return escapeHtml(String(child));
  if (Array.isArray(child)) return child.map(toHtml).join('');
  if (isRaw(child)) return child[RAW];
  const el = child as El;
  const open = `<${el.tag}${attrText(el.attrs)}>`;
  return VOID.has(el.tag) ? open : `${open}${el.children.map(toHtml).join('')}</${el.tag}>`;
}

/** A Lucide icon's inner markup drawn inline at a size: stroke follows the text colour (the .ch-i class). */
export function icon(inner: string, { size = 16, className }: { size?: number; className?: string } = {}): El {
  return h('svg', { class: cx('ch-i', className), width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' }, raw(inner));
}
