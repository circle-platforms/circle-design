// A formula written in TeX, as MathML, which Chromium lays out itself: no script runs on the page and a screen reader reads
// it. Temml (MIT) does the reading; the package ships it beside this file, so a product installs nothing more.
import temml from 'temml';

/**
 * The markup of a formula, or null when it is not TeX that can be read: the product then shows what was written. The words in
 * a formula come out escaped, and the commands that link, load or name anything (\href, \includegraphics, \class) are not
 * read. display: a formula on a line of its own, its fractions and sums at full height.
 */
export function texToMathml(tex: string, { display = false }: { display?: boolean } = {}): string | null {
  try {
    // The class keeps a page check (lib/audit.ts) out of what Temml draws, as it is kept out of Monaco and xterm.
    return temml.renderToString(tex, { displayMode: display, throwOnError: true, trust: false }).replace(/^<math>/, '<math class="tml-inline">');
  } catch {
    return null;
  }
}
