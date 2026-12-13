// 提示条, as the console writes it: a line in the page that says what state something is in and what to do about it
// (one action, or the answers to the question it asks). The tone colours the band and its icon; text and actions come
// from the caller.
import { classed, cx, h, icon, type Attrs, type Child, type El } from '../../lib/markup.ts';
import { btnClass } from '../button/markup.ts';

/** Lucide icons (vendor/lucide), one per tone: info, triangle-alert, circle-alert, circle-check; no tone uses info. */
const ICONS = {
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  warn: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  fail: '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
  pass: '<circle cx="12" cy="12" r="10"/><path d="m16 9-5.5 5.5L8 12"/>',
} as const;
export type BannerTone = keyof typeof ICONS | 'neutral';

export function banner(p: { tone?: BannerTone; title?: Child; text: Child; actions?: Child; role?: string; attrs?: Attrs }): El {
  const tone = p.tone ?? 'neutral';
  return h('div', { ...classed(cx('ch-banner', tone !== 'neutral' && `ch-banner--${tone}`), p.attrs), role: p.role },
    h('div', { class: 'ch-banner-in' },
      icon(ICONS[tone === 'neutral' ? 'info' : tone], { size: 16, className: 'ch-banner-icon' }),
      h('p', { class: 'ch-banner-body' }, p.title == null ? null : [h('strong', { class: 'ch-banner-title' }, p.title), ' '], h('span', { class: 'ch-banner-text' }, p.text)),
      p.actions == null ? null : h('div', { class: 'ch-banner-actions' }, p.actions)));
}

/** The class of a banner, for products that write their own element. page: it runs the page's whole width. */
export function bannerClass({ tone, page }: { tone?: BannerTone; page?: boolean } = {}): string {
  return cx('ch-banner', tone && tone !== 'neutral' && `ch-banner--${tone}`, page && 'ch-banner--page');
}

/** The classes of a banner's action: an extra-small ghost button. main: the step the banner asks the person to take
 *  now, an extra-small primary button; at most one in a banner. */
export function bannerActionClass({ main }: { main?: boolean } = {}): string {
  return btnClass({ variant: main ? 'primary' : 'ghost', size: 'xs' });
}

/** The classes of a banner's parts, in the order banner() writes them: in > icon, body (title, text), actions, close.
 *  A banner that holds facts or a form has a div for its body: the title, then the facts (ch-kv) or the fields, then
 *  the actions row (ch-actions) of small buttons, one under another; its actions are not in BANNER_PARTS.actions. */
export const BANNER_PARTS = { in: 'ch-banner-in', icon: 'ch-banner-icon', body: 'ch-banner-body', title: 'ch-banner-title', text: 'ch-banner-text', actions: 'ch-banner-actions', close: 'ch-banner-close' } as const;
