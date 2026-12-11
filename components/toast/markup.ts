// 通知, as the console writes it: what just happened, on a floating surface, after an action the page came back from.
// The tone colours the icon; text comes from the caller. Placing and dismissing it is the product's.
import { h, icon, type Attrs, type Child, type El } from '../../lib/markup.ts';

const ICONS = {
  pass: '<circle cx="12" cy="12" r="10"/><path d="m16 9-5.5 5.5L8 12"/>',
  fail: '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
  warn: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  neutral: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
} as const;

export function toast(p: { tone?: keyof typeof ICONS; text: Child; hint?: Child; attrs?: Attrs }): El {
  const tone = p.tone ?? 'neutral';
  return h('div', { class: 'ch-toast', 'data-tone': tone, ...p.attrs },
    icon(ICONS[tone], { size: 16, className: 'ch-toast-icon' }),
    h('div', { class: 'ch-toast-body' }, h('p', { class: 'ch-toast-text' }, p.text), p.hint == null ? null : h('p', { class: 'ch-toast-hint' }, p.hint)));
}

/** The class of a toast and of the stack that holds them, for products that write their own elements; the tone goes on
 *  the toast as data-tone (pass, fail, warn, info, neutral). inline: a stack in the page's flow, not a floating one. */
export function toastClass(): string {
  return 'ch-toast';
}
export function toastsClass({ inline }: { inline?: boolean } = {}): string {
  return inline ? 'ch-toasts ch-toasts--inline' : 'ch-toasts';
}
/** The names of a toast's parts, for products that write them: the body holds the text and the hint, the action follows it. */
export const TOAST_PARTS = { icon: 'ch-toast-icon', body: 'ch-toast-body', text: 'ch-toast-text', hint: 'ch-toast-hint', action: 'ch-toast-action', close: 'ch-toast-close' } as const;
