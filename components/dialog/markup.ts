// 对话框, the form that needs no script: it opens on its fragment (:target) and closes on another. Text comes from the
// caller; this file holds no wording.
import { h, type Child, type El } from '../../lib/markup.ts';
import { linkButton } from '../button/markup.ts';

export function fragmentDialog(p: {
  id: string;
  /** The accessible name, the title as plain text. */
  label: string;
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
  const content = [
    h('div', { class: 'ch-dialog-head' }, h(p.level === 3 ? 'h3' : 'h2', { class: 'ch-dialog-title' }, p.title)),
    h('div', { class: 'ch-dialog-body' }, p.body),
    h('div', { class: 'ch-dialog-foot' }, linkButton({ href: '#_', variant: 'secondary', children: p.close }), p.actions),
  ];
  const panel = p.form
    ? h('form', { class: 'ch-dialog-panel', method: 'post', action: p.form.action, enctype: p.form.multipart ? 'multipart/form-data' : undefined }, content)
    : h('div', { class: 'ch-dialog-panel' }, content);
  return h('div', { class: 'ch-dialog', id: p.id, role: 'dialog', 'aria-modal': 'true', 'aria-label': p.label }, panel);
}

/** A link that opens a fragment dialog. */
export function dialogLink(p: { target: string; className?: string; children?: Child }): El {
  return linkButton({ href: `#${p.target}`, className: p.className, children: p.children });
}
