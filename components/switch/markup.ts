// 开关. Its name is the caller's label; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The label that holds the words and the control, words first. */
export function switchClass(): string {
  return 'ch-switch';
}

/** The checkbox drawn as a switch (give it role="switch"). sm is the compact size for dense rows. */
export function switchCtlClass({ size }: { size?: 'sm' } = {}): string {
  return cx('ch-switch-ctl', size === 'sm' && 'ch-switch-ctl--sm');
}
