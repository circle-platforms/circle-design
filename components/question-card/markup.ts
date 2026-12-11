// 提问. Words come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of a question the model asks the person; multi when several options can be chosen. */
export function askClass({ multi }: { multi?: boolean } = {}): string {
  return cx('ch-ask', multi && 'ch-ask--multi');
}

export const ASK_PARTS = { desc: 'ch-ask-desc', foot: 'ch-ask-foot', from: 'ch-ask-from', glide: 'ch-ask-glide', head: 'ch-ask-head', label: 'ch-ask-label', mark: 'ch-ask-mark', opt: 'ch-ask-opt', opts: 'ch-ask-opts', q: 'ch-ask-q', text: 'ch-ask-text', words: 'ch-ask-words' } as const;
