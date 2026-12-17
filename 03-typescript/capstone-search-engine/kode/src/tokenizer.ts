const TOKEN_PATTERN = /[\p{L}\p{N}]+/gu;

/**
 * Menormalkan teks (NFKC + lowercase) dan mengekstrak token alfanumerik secara deterministik.
 * Mendukung filter stop-word opsional.
 */
export function tokenize(text: string, stopWords?: ReadonlySet<string>): string[] {
  const normalized = text.normalize('NFKC').toLowerCase();
  const matches = normalized.match(TOKEN_PATTERN);
  if (!matches) {
    return [];
  }
  if (!stopWords || stopWords.size === 0) {
    return matches;
  }
  const filtered: string[] = [];
  for (let i = 0; i < matches.length; i++) {
    const token = matches[i]!;
    if (!stopWords.has(token)) {
      filtered.push(token);
    }
  }
  return filtered;
}
