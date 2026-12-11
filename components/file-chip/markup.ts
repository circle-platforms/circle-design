// 文件块. Names come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of a file chip, for products that write their own element; its parts take the classes below. narrow: the
 *  name gets less room; sm: the small size, among small text. */
export function fileClass({ narrow, size }: { narrow?: boolean; size?: 'sm' } = {}): string {
  return cx('ch-file', narrow && 'ch-file--narrow', size === 'sm' && 'ch-file--sm');
}
export const FILE_PARTS = { name: 'ch-file-name', base: 'ch-file-base', ext: 'ch-file-ext', meta: 'ch-file-meta', remove: 'ch-file-remove', list: 'ch-files' } as const;
