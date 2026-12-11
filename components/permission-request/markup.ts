// 权限请求. Words come from the caller; this file holds no wording.

/** The class of a request for the person's permission inside the conversation. */
export function requestClass(): string {
  return 'ch-request';
}

/** A request's parts; scope says whose a grant is outside a request (a shield, the scope, the session's name in a
 *  strong under it). */
export const REQUEST_PARTS = { acts: 'ch-request-acts', diff: 'ch-request-diff', done: 'ch-request-done', explain: 'ch-request-explain', fields: 'ch-request-fields', from: 'ch-request-from', head: 'ch-request-head', impact: 'ch-request-impact', input: 'ch-request-input', key: 'ch-request-key', more: 'ch-request-more', no: 'ch-request-no', path: 'ch-request-path', pr: 'ch-request-pr', scope: 'ch-request-scope', what: 'ch-request-what', why: 'ch-request-why', yes: 'ch-request-yes' } as const;
