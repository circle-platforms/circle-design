// 技术信息. Words come from the caller; this file holds no wording.

/** The class of technical details folded away: a details element whose summary carries the chevron (TECH_PARTS.chev) and
 *  whose content is the body. */
export function techClass(): string {
  return 'ch-tech';
}

export const TECH_PARTS = { chev: 'ch-tech-chev', body: 'ch-tech-body', list: 'ch-tech-list', copy: 'ch-tech-copy', foot: 'ch-tech-foot', all: 'ch-tech-all', block: 'ch-tech-block', pre: 'ch-tech-pre' } as const;
