/**
 * The /collection headline: one or two lines, the second indented by 0.6em.
 * Stored in collections.headline as the lines joined by a newline.
 *
 * Its type is huge (up to 200px) and the desktop column is narrow, so even a
 * short line of wide letters can overflow: "WWWWW" does not fit on the second
 * line at 1024px. A character limit alone can't prevent that, so the page also
 * shrinks the type, only when a line would not fit. headlineFitEm gives the
 * widest line's width in em; the page caps the font size at the column width
 * divided by it. The default "Every / design." always fits with room to spare,
 * so it keeps its exact size.
 */

export const HEADLINE_MAX_LINES = 2;
/** Per line. Measured: 6 to 8 typical characters fit at full size on every screen; longer lines shrink. */
export const HEADLINE_MAX_LINE_LENGTH = 12;
/** The second line's indent, as on the page (pl-[0.6em]). */
const SECOND_LINE_INDENT_EM = 0.6;
/** Covers subpixel rounding. Measured widths were never above the summed glyph widths. */
const SAFETY = 1.02;

/**
 * Advance widths in em of the headline face (Archivo 800, 62% width, -0.01em
 * tracking, uppercase), measured in Chrome. Kerning only narrows a line, so
 * the sum is an upper bound. Unlisted characters count as the widest glyph.
 * Remeasure if the display font or its settings change.
 */
const GLYPH_EM: Readonly<Record<string, number>> = {
  A: 0.49, B: 0.4725, C: 0.4948, D: 0.4931, E: 0.4425, F: 0.3852, G: 0.5222, H: 0.4944, I: 0.2334,
  J: 0.4161, K: 0.4914, L: 0.4016, M: 0.6672, N: 0.4984, O: 0.5331, P: 0.4623, Q: 0.5331, R: 0.4877,
  S: 0.4441, T: 0.4477, U: 0.4853, V: 0.4627, W: 0.6931, X: 0.4769, Y: 0.4697, Z: 0.4533,
  "0": 0.4167, "1": 0.3516, "2": 0.4075, "3": 0.4145, "4": 0.4045, "5": 0.4166, "6": 0.4169,
  "7": 0.3697, "8": 0.4052, "9": 0.4169,
  " ": 0.1069, ".": 0.202, ",": 0.202, "'": 0.1894, "’": 0.1877, "!": 0.2483, "?": 0.3995, "&": 0.5241,
  "-": 0.23, "–": 0.3, "—": 0.61, ":": 0.2111, ";": 0.2111, '"': 0.3545, "“": 0.3398, "”": 0.3398,
  "(": 0.3553, ")": 0.3553, "/": 0.2613, "+": 0.4989, "#": 0.4703, "@": 0.6694, "%": 0.6938,
};
const WIDEST_EM = Math.max(...Object.values(GLYPH_EM));

/** Stored value or form input → the non-empty, trimmed lines (at most two). */
export function parseHeadline(value: unknown): string[] {
  if (typeof value !== "string") return [];
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, HEADLINE_MAX_LINES);
}

export function serializeHeadline(lines: string[]): string {
  return lines.join("\n");
}

/** Width in em of the widest headline line, second-line indent included, with a small safety margin. */
export function headlineFitEm(lines: string[]): number {
  const widths = lines.map(
    (line, index) =>
      (index > 0 ? SECOND_LINE_INDENT_EM : 0) +
      [...line.toUpperCase()].reduce((sum, char) => sum + (GLYPH_EM[char] ?? WIDEST_EM), 0),
  );
  return Math.max(1, ...widths) * SAFETY;
}
