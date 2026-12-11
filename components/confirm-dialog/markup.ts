// 确认, the form that needs no script: the confirmation's card (its icon beside the title and the consequences) in the
// layer of a fragment dialog, opened by its address. Text comes from the caller; this file holds no wording.
import { cx, h, icon, type Child, type El } from '../../lib/markup.ts';
import { dialogLayer } from '../dialog/markup.ts';

/** Each tone's icon (Lucide): triangle-alert, and share-2 for sharing to everyone. */
const ICONS = {
  warn: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>', // triangle-alert
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>', // share-2
} as const;

/**
 * A confirmation that needs no script, opened by a link to #id: the small card with the tone's icon
 * beside the title, then text, the consequences, which describe the card (aria-describedby), the list of more of them
 * and the rest of the body (a must-check box, the checks); the foot holds the close link and the actions (the confirm
 * button, its words the action itself). tone: danger (the failure colour) for what cannot be undone or affects others,
 * share for sharing to everyone; none is the notice colour. icon: another icon in the circle (trash-2 for a deletion).
 * With form, the card is a POST form and its buttons submit it.
 */
export function confirmDialog(p: {
  id: string;
  title: Child;
  /** The heading level of the title within the page. */
  level?: 2 | 3;
  text: Child;
  list?: readonly Child[];
  body?: Child;
  actions?: Child;
  /** The close link's text. */
  close: string;
  tone?: 'danger' | 'share';
  icon?: Child;
  form?: { action: string; multipart?: boolean };
  /** sm (the default, 420), md (560) or lg (840). */
  size?: 'sm' | 'md' | 'lg';
}): El {
  const titleId = `${p.id}-title`;
  const textId = `${p.id}-text`;
  const size = p.size ?? 'sm';
  return dialogLayer({
    id: p.id, labelledBy: titleId, describedBy: textId, actions: p.actions, close: p.close, form: p.form,
    size: size === 'md' ? undefined : size, className: p.tone && `ch-confirm--${p.tone}`,
    content: h('div', { class: 'ch-confirm-main' },
      h('span', { class: 'ch-confirm-icon' }, p.icon ?? icon(ICONS[p.tone === 'share' ? 'share' : 'warn'], { size: 18 })),
      h('div', { class: 'ch-confirm-text' },
        h(p.level === 3 ? 'h3' : 'h2', { class: 'ch-dialog-title', id: titleId }, p.title),
        h('div', { class: 'ch-confirm-desc', id: textId }, p.text,
          p.list?.length ? h('ul', { class: 'ch-confirm-list' }, p.list.map((item) => h('li', null, item))) : null),
        p.body)),
  });
}

// For a product that writes the confirmation in its own markup (the workbench's JSX).
/** The class a dialog card adds when it confirms an action: danger for one that cannot be undone, share for sharing to the
 *  public space; with neither, the confirmation is a warning. Use it with dialogClass({ size: 'sm' }) for a short one. */
export function confirmClass({ tone }: { tone?: 'danger' | 'share' } = {}): string {
  return cx(tone && `ch-confirm--${tone}`);
}

/** A confirmation's parts: the main row with its icon and its text (the title, the consequences and a list of them); the
 *  preflight checks, each with its mark, its text and a fix; the field for typing a name to confirm. */
export const CONFIRM_PARTS = { main: 'ch-confirm-main', icon: 'ch-confirm-icon', text: 'ch-confirm-text', list: 'ch-confirm-list', checks: 'ch-confirm-checks', check: 'ch-confirm-check', mark: 'ch-confirm-mark', checkText: 'ch-confirm-check-text', fix: 'ch-confirm-fix', type: 'ch-confirm-type', desc: 'ch-confirm-desc' } as const;
