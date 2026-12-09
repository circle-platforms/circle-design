// 状态标签. Text comes from the caller; this file holds no wording.
import { h, cx, type Child, type El } from '../../lib/markup.ts';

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

/** A badge led by an icon when one is given, otherwise by a dot of its tone (the console's current form). */
export function badge({ tone, icon, children }: { tone: BadgeTone; icon?: El; children?: Child }): El {
  return h('span', { class: badgeClass({ tone }) }, icon ?? dot({ tone }), children);
}
