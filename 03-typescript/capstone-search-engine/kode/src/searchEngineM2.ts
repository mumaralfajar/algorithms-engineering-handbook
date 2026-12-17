import { PopularityFenwick } from './popularityFenwick.js';
import { RadixAutocomplete, type AutocompleteSuggestion } from './radixAutocomplete.js';
import { SearchEngineM1 } from './searchEngineM1.js';
import { tokenize } from './tokenizer.js';

export interface RankedDocResult {
  readonly docId: number;
  readonly popularity: number;
}

/**
 * Fasad Capstone Mini Full-Text Search Engine Milestone M2:
 * SearchEngineM1 (Inverted Index) + RadixAutocomplete (prefix autocomplete)
 * + PopularityFenwick (skor popularitas dinamis O(log N)).
 */
export class SearchEngineM2 {
  private readonly baseEngine: SearchEngineM1;
  private readonly autocomplete = new RadixAutocomplete();
  private readonly popularity: PopularityFenwick;
  private readonly docUniqueTerms = new Map<number, string[]>();
  private readonly stopWords: ReadonlySet<string>;

  public constructor(
    options: { maxDocuments?: number; stopWords?: ReadonlySet<string> } = {}
  ) {
    this.stopWords = options.stopWords ?? new Set();
    this.baseEngine = new SearchEngineM1(this.stopWords);
    this.popularity = new PopularityFenwick(options.maxDocuments ?? 4096);
  }

  public get documentCount(): number {
    return this.baseEngine.documentCount;
  }

  public indexDocument(docId: number, text: string): void {
    const prevTerms = this.docUniqueTerms.get(docId);
    if (prevTerms !== undefined) {
      for (const t of prevTerms) {
        this.autocomplete.decrementTerm(t, 1);
      }
    }

    this.baseEngine.indexDocument(docId, text);
    const uniqueTerms = Array.from(new Set(tokenize(text, this.stopWords)));
    this.docUniqueTerms.set(docId, uniqueTerms);
    for (const t of uniqueTerms) {
      this.autocomplete.incrementTerm(t, 1);
    }
  }

  public recordClick(docId: number, weight = 1): void {
    this.popularity.recordClick(docId, weight);
  }

  public autocompletePrefix(prefix: string, limit = 10): AutocompleteSuggestion[] {
    const normalized = prefix.normalize('NFKC').toLowerCase().trim();
    if (normalized.length === 0) return [];
    return this.autocomplete.suggest(normalized, limit);
  }

  public searchAndByPopularity(query: string): RankedDocResult[] {
    const docIds = this.baseEngine.searchAnd(query);
    const ranked: RankedDocResult[] = [];
    for (let i = 0; i < docIds.length; i++) {
      const docId = docIds[i]!;
      ranked.push({
        docId,
        popularity: this.popularity.documentScore(docId),
      });
    }
    ranked.sort((a, b) => (b.popularity !== a.popularity ? b.popularity - a.popularity : a.docId - b.docId));
    return ranked;
  }

  public popularityRangeSum(leftDocId: number, rightDocId: number): number {
    return this.popularity.rangeScore(leftDocId, rightDocId);
  }

  public vocabulary(): string[] {
    return this.baseEngine.vocabulary();
  }

  public postings(term: string): Uint32Array {
    return this.baseEngine.postings(term);
  }

  public termFrequency(term: string, docId: number): number {
    return this.baseEngine.termFrequency(term, docId);
  }

  public documentScore(docId: number): number {
    return this.popularity.documentScore(docId);
  }

  public assertInvariants(): void {
    this.baseEngine.assertInvariants();
    this.autocomplete.assertInvariants();
  }
}
