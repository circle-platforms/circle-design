// 流式输出. Words come from the caller; this file holds no wording.

/** The class of a reply while it streams and of the line that says it stopped; data-state is streaming, waiting or
 *  error. The failure (STREAM_PARTS.fail) holds its line (failLine: the cause, then an icon button with
 *  aria-expanded and the arrow when the endpoint said more) and its body (failBody: those words, what to check, what can be
 *  done). failHead is the earlier form, whose whole head opened the body. */
export function streamClass(): string {
  return 'ch-stream';
}

export const STREAM_PARTS = { acts: 'ch-stream-acts', bar: 'ch-stream-bar', caret: 'ch-stream-caret', cause: 'ch-stream-cause', chev: 'ch-stream-chev', copy: 'ch-stream-copy', detail: 'ch-stream-detail', fail: 'ch-stream-fail', failBody: 'ch-stream-fail-body', failHead: 'ch-stream-fail-head', failLine: 'ch-stream-fail-line', hint: 'ch-stream-hint', note: 'ch-stream-note', ring: 'ch-stream-ring', status: 'ch-stream-status', text: 'ch-stream-text', word: 'ch-stream-word' } as const;
