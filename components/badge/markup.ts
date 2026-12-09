// 状态标签. Text comes from the caller; this file holds no wording.
import { h, cx, icon, type Child, type El } from '../../lib/markup.ts';

export type BadgeTone = 'pass' | 'fail' | 'warn' | 'info' | 'pending';

/** The classes of a badge, for products that write their own element (the workbench's JSX). No tone: a neutral badge. */
export function badgeClass({ tone, size }: { tone?: BadgeTone; size?: 'sm' } = {}): string {
  return cx('ch-badge', tone && `ch-badge--${tone}`, size === 'sm' && 'ch-badge--sm');
}

/** The compact form: a dot and the word, used in table cells and rows. No tone: a plain grey dot. */
export function statusClass({ tone }: { tone?: BadgeTone } = {}): string {
  return cx('ch-status', tone && `ch-status--${tone}`);
}

export function dotClass({ tone }: { tone?: BadgeTone } = {}): string {
  return cx('ch-dot', tone && `ch-dot--${tone}`);
}

export function dot({ tone }: { tone: BadgeTone }): El {
  return h('span', { class: dotClass({ tone }), 'aria-hidden': 'true' });
}

/** Each tone's icon (Lucide): check, x, triangle-alert, clock, circle-dashed. */
const TONE_ICONS: Readonly<Record<BadgeTone, string>> = {
  pass: "<path d=\"M20 6 9 17l-5-5\"/>", // check
  fail: "<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>", // x
  warn: "<path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\"/><path d=\"M12 9v4\"/><path d=\"M12 17h.01\"/>", // triangle-alert
  info: "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 6v6l4 2\"/>", // clock
  pending: "<path d=\"M10.1 2.182a10 10 0 0 1 3.8 0\"/><path d=\"M13.9 21.818a10 10 0 0 1-3.8 0\"/><path d=\"M17.609 3.721a10 10 0 0 1 2.69 2.7\"/><path d=\"M2.182 13.9a10 10 0 0 1 0-3.8\"/><path d=\"M20.279 17.609a10 10 0 0 1-2.7 2.69\"/><path d=\"M21.818 10.1a10 10 0 0 1 0 3.8\"/><path d=\"M3.721 6.391a10 10 0 0 1 2.7-2.69\"/><path d=\"M6.391 20.279a10 10 0 0 1-2.69-2.7\"/>", // circle-dashed
};

/** The icon of a tone, for the full badge. */
export function toneIcon(tone: BadgeTone): El {
  return icon(TONE_ICONS[tone], { size: 12 });
}

/**
 * A badge: the tone's icon, the words, a soft tint. mark: 'dot' leads with a dot instead (the console's earlier form);
 * 'none' leaves the mark out. A caller's own icon replaces the tone's.
 */
export function badge({ tone, mark = 'icon', icon: own, children }: { tone: BadgeTone; mark?: 'icon' | 'dot' | 'none'; icon?: El; children?: Child }): El {
  const lead = own ?? (mark === 'icon' ? toneIcon(tone) : mark === 'dot' ? dot({ tone }) : null);
  return h('span', { class: badgeClass({ tone }) }, lead, children);
}
