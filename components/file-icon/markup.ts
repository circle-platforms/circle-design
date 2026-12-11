// 文件类型. Words come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

export type FileKind = 'sheet' | 'doc' | 'data' | 'code' | 'image' | 'archive' | 'folder' | 'other';

/** Each kind's glyph (a Lucide icon name). */
export const FILE_KIND_ICON: Record<FileKind, string> = {
  sheet: 'file-spreadsheet', doc: 'file-text', data: 'file-braces', code: 'file-code',
  image: 'file-image', archive: 'file-archive', folder: 'folder', other: 'file',
};

/** The extensions each kind takes, the same table the gallery's script uses. */
export const FILE_EXTENSIONS: Record<string, FileKind> = {
  xlsx: 'sheet', xls: 'sheet', csv: 'sheet', numbers: 'sheet',
  pdf: 'doc', docx: 'doc', doc: 'doc', md: 'doc', mdx: 'doc', rst: 'doc', txt: 'doc', pptx: 'doc', rtf: 'doc',
  json: 'data', jsonc: 'data', yaml: 'data', yml: 'data', xml: 'data', toml: 'data', lock: 'data', ini: 'data', env: 'data',
  ts: 'code', tsx: 'code', js: 'code', mjs: 'code', py: 'code', go: 'code', java: 'code', rs: 'code', sh: 'code', sql: 'code', c: 'code', cpp: 'code',
  png: 'image', jpg: 'image', jpeg: 'image', gif: 'image', svg: 'image', webp: 'image',
  zip: 'archive', gz: 'archive', tar: 'archive', '7z': 'archive', rar: 'archive',
};

/** What kind of file a name or an extension is, and the extension its type word is written from (empty for a folder
 *  or a type the table does not know). A name ending in "/" is a folder. */
export function fileKind(nameOrExt: string): { kind: FileKind; ext: string } {
  const s = String(nameOrExt || '').trim().toLowerCase();
  if (s === 'folder' || s.endsWith('/')) return { kind: 'folder', ext: '' };
  const ext = s.includes('.') ? s.split('.').pop()! : s;
  const kind = FILE_EXTENSIONS[ext];
  return kind ? { kind, ext } : { kind: 'other', ext: '' };
}

/** The class of a file's type mark: the 16-pixel glyph (with its type word after it when shown), tile for the sheet
 *  with a folded corner and the word inside, lg for the large tile. */
export function fileTypeClass({ tile, lg }: { tile?: boolean; lg?: boolean } = {}): string {
  return cx('ch-filetype', tile && 'ch-filetype--tile', lg && 'ch-filetype--lg');
}

/** A file type mark's parts: the short type word (XLSX, PDF, MD). */
export const FILETYPE_PARTS = { label: 'ch-filetype-label' } as const;
