// 模型选择. Words come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of the model chip under the message box; attention when the model needs the person (sign in, choose). */
export function modelClass({ attention }: { attention?: boolean } = {}): string {
  return cx('ch-model', attention && 'ch-model--attention');
}

/** The class of the model's menu, or of the effort menu. */
export function modelMenuClass({ effort }: { effort?: boolean } = {}): string {
  return cx('ch-model-menu', effort && 'ch-model-menu--effort');
}

export const MODEL_PARTS = { dot: 'ch-model-dot', level: 'ch-model-level', menu: 'ch-model-menu', name: 'ch-model-name' } as const;
