// 对话框, the form that needs no script: a layer over the page that opens on its fragment (:target) and closes on another,
// holding the same card as every dialog. Text comes from the caller; this file holds no wording.
import { h, type Child, type El } from '../../lib/markup.ts';
import { linkButton } from '../button/markup.ts';

/**
 * The card is named by its title (aria-labelledby). It is not marked modal: markup and style alone leave the page behind
 * it usable, Tab can leave it and Esc does nothing. A product script that makes the page behind it inert adds
 * aria-modal="true" to the card while it does, and keeps Tab inside and closes on Esc (see the dialog's rules).
 */
export function fragmentDialog(p: {
  id: string;
  title: Child;
  /** The heading level of the title within the page. */
  level?: 2 | 3;
  body: Child;
  actions?: Child;
  /** The close link's text. */
  close: string;
  /** Where the dialog sends its form: the panel becomes a POST form. */
  form?: { action: string; multipart?: boolean };
}): El {
  const titleId = `${p.id}-title`;
  const content = [
    h('div', { class: 'ch-dialog-head' }, h(p.level === 3 ? 'h3' : 'h2', { class: 'ch-dialog-title', id: titleId }, p.title)),
    h('div', { class: 'ch-dialog-body' }, p.body),
    h('div', { class: 'ch-dialog-foot' }, linkButton({ href: '#_', variant: 'secondary', children: p.close }), p.actions),
  ];
  // The layer carries the address (its id is the fragment) and the scrim; the card is the dialog. A form inside the card
  // lays out as if it were not there, so its submit buttons can stand in the card's foot.
  const card = h('div', { class: 'ch-dialog', role: 'dialog', 'aria-labelledby': titleId }, p.form
    ? h('form', { method: 'post', action: p.form.action, enctype: p.form.multipart ? 'multipart/form-data' : undefined }, content)
    : content);
  return h('div', { class: 'ch-dialog-layer', id: p.id }, card);
}

/** A link that opens a fragment dialog. */
export function dialogLink(p: { target: string; className?: string; children?: Child }): El {
  return linkButton({ href: `#${p.target}`, className: p.className, children: p.children });
}
