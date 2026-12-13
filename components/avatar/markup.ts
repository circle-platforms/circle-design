// 头像. This file holds no wording: the initial comes from the caller.
import { cx } from '../../lib/markup.ts';

/** The class of an avatar, for products that write their own element: size xs (20 px), sm (24) or lg (32), 28 by
 *  default; me, the person signed in (the area's blue tint); off, an account that is disabled (half opaque); more, the
 *  +N of a stack, which opens the whole list. */
export function avatarClass({ size, me, off, more }: { size?: 'xs' | 'sm' | 'lg'; me?: boolean; off?: boolean; more?: boolean } = {}): string {
  return cx('ch-avatar', size && `ch-avatar--${size}`, me && 'ch-avatar--me', off && 'ch-avatar--off', more && 'ch-avatar--more');
}
