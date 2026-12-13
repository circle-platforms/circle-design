// 证据. This file holds no wording: it names the classes for products that write their own element.

/** The class of one claim's evidence; its verdict goes in data-verdict (pass, fail; any other keeps the neutral rule). */
export function evidenceClass(): string {
  return 'ch-evidence';
}

/** Its parts: the head (head) with the verdict (verdict: its icon and word) and who produced the claim (judge, is-model
 *  for a model); the quotation (quote); the statement after its label (why); the foot (foot) with the location (loc) and
 *  the link that opens the original (open). */
export const EVIDENCE_PARTS = { head: 'ch-evidence-head', verdict: 'ch-evidence-verdict', judge: 'ch-evidence-judge', quote: 'ch-evidence-quote', why: 'ch-evidence-why', foot: 'ch-evidence-foot', loc: 'ch-evidence-loc', open: 'ch-evidence-open' } as const;
