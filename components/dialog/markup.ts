// 对话框, the form that needs no script: a layer over the page that opens on its fragment (:target) and closes on another,
// holding the same card as every dialog. Text comes from the caller; this file holds no wording.
import { cx, h, type Child, type El } from '../../lib/markup.ts';
import { linkButton } from '../button/markup.ts';

/**
 * The card is named by its title (aria-labelledby). It is not marked modal: markup and style alone leave the page behind
 * it usable, Tab can leave it and Esc does nothing. A product script that makes the page behind it inert adds
 * aria-modal="true" to the card while it does, and keeps Tab inside and closes on Esc (see the dialog's rules).
 * size: sm (420) for a short confirmation, lg (840) for much content; long: a hairline under the title for a body that
 * scrolls; className: more classes on the card.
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
  size?: 'sm' | 'lg';
  long?: boolean;
  className?: string;
}): El {
  const titleId = `${p.id}-title`;
  return dialogLayer({
    id: p.id, labelledBy: titleId, actions: p.actions, close: p.close, form: p.form, size: p.size, long: p.long, className: p.className,
    content: [
      h('div', { class: 'ch-dialog-head' }, h(p.level === 3 ? 'h3' : 'h2', { class: 'ch-dialog-title', id: titleId }, p.title)),
      h('div', { class: 'ch-dialog-body' }, p.body),
    ],
  });
}

/**
 * The layer and the card of a fragment dialog around content of the caller's own (a confirmation's icon and words in
 * place of the head and the body): the card named by the title whose id is labelledBy and described by the element whose
 * id is describedBy, then the foot with the close link and the actions; with form, the card is a POST form.
 */
export function dialogLayer(p: {
  id: string;
  content: Child;
  labelledBy: string;
  describedBy?: string;
  actions?: Child;
  close: string;
  form?: { action: string; multipart?: boolean };
  size?: 'sm' | 'lg';
  long?: boolean;
  className?: string;
}): El {
  const content = [p.content, h('div', { class: 'ch-dialog-foot' }, linkButton({ href: '#_', variant: 'secondary', children: p.close }), p.actions)];
  // The layer carries the address (its id is the fragment) and the scrim; the card is the dialog. A form inside the card
  // lays out as if it were not there, so its submit buttons can stand in the card's foot.
  const card = h('div', { class: cx(dialogClass({ size: p.size, long: p.long }), p.className), role: 'dialog', 'aria-labelledby': p.labelledBy, 'aria-describedby': p.describedBy }, p.form
    ? h('form', { method: 'post', action: p.form.action, enctype: p.form.multipart ? 'multipart/form-data' : undefined }, content)
    : content);
  return h('div', { class: 'ch-dialog-layer', id: p.id }, card);
}

/** A link that opens a fragment dialog. */
export function dialogLink(p: { target: string; className?: string; children?: Child }): El {
  return linkButton({ href: `#${p.target}`, className: p.className, children: p.children });
}

/** The class of a dialog card: sm for a short confirmation (420), lg for one with much in it (840); long when the body runs
 *  long enough that a hairline closes the head. */
export function dialogClass({ size, long }: { size?: 'sm' | 'lg'; long?: boolean } = {}): string {
  return cx('ch-dialog', size && `ch-dialog--${size}`, long && 'ch-dialog--long');
}

/** A dialog's parts: the head with its titles (the title and a line under it) and its close button; the body, which alone
 *  scrolls; the foot with the actions and, at its left, a note; a picture shown large in the body. A form may wrap the body and the foot.
 *  A body with an index (settings) holds indexed, which fills it: the dialog's own index at its start (index: its search
 *  over indexList, the list that alone scrolls, of indexGroup groups, each named by its label) beside page, the page it
 *  chose, which scrolls alone; under 721 px the index is a strip over the page.
 *  scrim: the element a product puts under its dialog in place of the native backdrop. */
export const DIALOG_PARTS = { head: 'ch-dialog-head', titles: 'ch-dialog-titles', title: 'ch-dialog-title', sub: 'ch-dialog-sub', body: 'ch-dialog-body', foot: 'ch-dialog-foot', note: 'ch-dialog-note', image: 'ch-dialog-image', indexed: 'ch-dialog-indexed', index: 'ch-dialog-index', indexList: 'ch-dialog-index-list', indexGroup: 'ch-dialog-index-group', page: 'ch-dialog-page', scrim: 'ch-dialog-scrim' } as const;
