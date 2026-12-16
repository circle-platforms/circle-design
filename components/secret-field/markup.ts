// 令牌, as a page written on a server shows a value once: masked, with a button that shows it for a while and one that
// copies it. Text comes from the caller; this file holds no wording.
import { h, icon, type Child, type El } from '../../lib/markup.ts';
import { COPY_PARTS, copyClass } from '../copy-button/markup.ts';

/** The classes of a secret's parts, for a product's script: the field, its show button, the note above it, the facts
 *  under it, and the layer of characters that settle into the value while it is being shown. */
export const SECRET_PARTS = { field: 'ch-secret', toggle: 'ch-secret-toggle', once: 'ch-secret-once', facts: 'ch-secret-facts', scramble: 'ch-secret-scramble', noise: 'ch-secret-noise', decoding: 'is-decoding' } as const;

// Lucide's key-round, eye, eye-off, copy, check and triangle-alert.
const KEY = '<path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/>';
const EYE = '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>';
const EYE_OFF = '<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/>';
const COPY = '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>';
const CHECK = '<path d="M20 6 9 17l-5-5"/>';
const ALERT = '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>';

/** What is said above a value shown only once: a note in the warning colours, read before the value. */
export function secretOnce(text: Child): El {
  return h('p', { class: SECRET_PARTS.once, role: 'note' }, icon(ALERT, { size: 14 }), h('span', null, text));
}

/**
 * A value shown once, masked from the start: a read-only password input, so nothing reads it out or shows it over a
 * shoulder, with the show button (a toggle whose name never changes) and the copy button. Both need the product's script,
 * which turns the input to text while the button is pressed, and back after twenty seconds or when the window loses
 * focus; data-copy-target names the input to copy. Without a script the value cannot be read here: unscripted is what
 * stands in its place there. facts: what the value is for, under the field.
 */
export function secretField(p: { id: string; label: Child; value: string; show: string; copy: string; facts?: readonly Child[]; unscripted?: Child }): El {
  const facts = p.facts?.length ? `${p.id}-facts` : undefined;
  return h('div', { class: 'ch-field' },
    h('label', { class: 'ch-field-label', for: p.id }, p.label),
    h('div', { class: `ch-input ${SECRET_PARTS.field}` },
      icon(KEY, { size: 14 }),
      h('input', { id: p.id, type: 'password', readonly: true, value: p.value, autocomplete: 'off', spellcheck: 'false', 'aria-describedby': facts }),
      h('button', { type: 'button', class: SECRET_PARTS.toggle, 'aria-pressed': 'false', 'aria-label': p.show },
        icon(EYE, { size: 14, className: 'ch-secret-show' }), icon(EYE_OFF, { size: 14, className: 'ch-secret-hide' })),
      h('button', { type: 'button', class: copyClass(), 'aria-label': p.copy, 'data-copy-target': `#${p.id}` },
        h('span', { class: COPY_PARTS.marks }, icon(COPY, { size: 14, className: COPY_PARTS.idle }), icon(CHECK, { size: 14, className: COPY_PARTS.done })))),
    facts === undefined ? null : h('p', { class: SECRET_PARTS.facts, id: facts }, p.facts!.map((fact) => h('span', null, fact))),
    p.unscripted === undefined ? null : h('noscript', null, p.unscripted));
}
