// 空状态. Its words come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** center: words under the art, centred (a whole pane); compact: less space around (a panel or a list). */
export function emptyClass({ center, compact, framed, row }: { center?: boolean; compact?: boolean; framed?: boolean; row?: boolean } = {}): string {
  return cx('ch-empty', center && 'ch-empty--center', compact && 'ch-empty--compact', framed && 'ch-empty--framed', row && 'ch-empty--row');
}
