export interface Bm25Options {
  readonly k1?: number;
  readonly b?: number;
}

/**
 * Indeks Okapi BM25 untuk pemeringkatan relevansi dokumen berdasarkan TF-IDF terukur panjang.
 */
export class Bm25Index {
  private readonly docLengths = new Map<number, number>();
  private readonly termDocFreq = new Map<string, Map<number, number>>();
  private totalLength = 0;

  public get documentCount(): number {
    return this.docLengths.size;
  }

  public addDocument(docId: number, tokens: readonly string[]): void {
    if (this.docLengths.has(docId)) {
      throw new Error(`Dokumen ${docId} sudah terindeks di Bm25Index.`);
    }
    this.docLengths.set(docId, tokens.length);
    this.totalLength += tokens.length;

    const counts = new Map<string, number>();
    for (let i = 0; i < tokens.length; i++) {
      const term = tokens[i]!;
      counts.set(term, (counts.get(term) ?? 0) + 1);
    }

    for (const [term, tf] of counts.entries()) {
      let postings = this.termDocFreq.get(term);
      if (!postings) {
        postings = new Map<number, number>();
        this.termDocFreq.set(term, postings);
      }
      postings.set(docId, tf);
    }
  }

  public scoreQuery(
    queryTokens: readonly string[],
    options: Bm25Options = {}
  ): Map<number, number> {
    const k1 = options.k1 ?? 1.5;
    const b = options.b ?? 0.75;
    const n = this.docLengths.size;
    const scores = new Map<number, number>();
    if (n === 0 || queryTokens.length === 0) {
      return scores;
    }

    const avgdl = Math.max(1e-9, this.totalLength / n);
    const uniqueTerms = new Set(queryTokens);

    for (const term of uniqueTerms) {
      const postings = this.termDocFreq.get(term);
      if (!postings) continue;
      const df = postings.size;
      const idf = Math.log((n - df + 0.5) / (df + 0.5) + 1.0);

      for (const [docId, tf] of postings.entries()) {
        const dl = this.docLengths.get(docId) ?? 0;
        const norm = tf * (k1 + 1.0);
        const denom = tf + k1 * (1.0 - b + b * (dl / avgdl));
        const contrib = idf * (norm / denom);
        scores.set(docId, (scores.get(docId) ?? 0) + contrib);
      }
    }
    return scores;
  }
}
