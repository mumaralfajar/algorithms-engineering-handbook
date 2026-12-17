import { fuzzyMatchTerms, type FuzzyTermMatch } from './fuzzyMatcher.js';
import type { AutocompleteSuggestion } from './radixAutocomplete.js';
import { SearchEngineM2 } from './searchEngineM2.js';
import { tokenize } from './tokenizer.js';
import { TopKMinHeap } from './topKMinHeap.js';

export interface FuzzySearchOptions {
  readonly k?: number;
  readonly maxEditDistance?: number;
  readonly popularityWeight?: number;
}

export interface FuzzySearchResult {
  readonly docId: number;
  readonly score: number;
  readonly popularity: number;
  readonly matchedTerms: readonly string[];
}

function compareFuzzyResults(a: FuzzySearchResult, b: FuzzySearchResult): number {
  if (Math.abs(a.score - b.score) > 1e-12) {
    return a.score - b.score;
  }
  if (a.popularity !== b.popularity) {
    return a.popularity - b.popularity;
  }
  // docId lebih kecil memiliki prioritas lebih tinggi saat tie
  return b.docId - a.docId;
}

/**
 * Fasad Capstone Mini Full-Text Search Engine Milestone M3:
 * SearchEngineM2 + Fuzzy Matching (Levenshtein Edit Distance DP)
 * + Top-K Min-Heap O(N log K).
 */
export class SearchEngineM3 {
  private readonly m2: SearchEngineM2;
  private readonly stopWords: ReadonlySet<string>;

  public constructor(
    options: { maxDocuments?: number; stopWords?: ReadonlySet<string> } = {}
  ) {
    this.stopWords = options.stopWords ?? new Set();
    this.m2 = new SearchEngineM2(options);
  }

  public get documentCount(): number {
    return this.m2.documentCount;
  }

  public indexDocument(docId: number, text: string): void {
    this.m2.indexDocument(docId, text);
  }

  public recordClick(docId: number, weight = 1): void {
    this.m2.recordClick(docId, weight);
  }

  public autocompletePrefix(prefix: string, limit = 10): AutocompleteSuggestion[] {
    return this.m2.autocompletePrefix(prefix, limit);
  }

  public suggestCorrections(
    queryTerm: string,
    maxEditDistance = 2,
    limit = 5
  ): FuzzyTermMatch[] {
    const normalized = queryTerm.normalize('NFKC').toLowerCase().trim();
    if (normalized.length === 0) {
      return [];
    }
    return fuzzyMatchTerms(normalized, this.m2.vocabulary(), maxEditDistance).slice(0, limit);
  }

  public searchFuzzyTopK(
    query: string,
    options: FuzzySearchOptions = {}
  ): FuzzySearchResult[] {
    const k = options.k ?? 10;
    const maxEditDistance = options.maxEditDistance ?? 1;
    const popularityWeight = options.popularityWeight ?? 0.25;

    if (!Number.isInteger(k) || k <= 0) {
      throw new RangeError(`k harus bilangan bulat positif: ${k}`);
    }

    const queryTokens = Array.from(new Set(tokenize(query, this.stopWords)));
    if (queryTokens.length === 0) {
      return [];
    }

    const vocab = this.m2.vocabulary();
    const docRelevance = new Map<number, number>();
    const docMatchedTerms = new Map<number, Set<string>>();

    for (const qToken of queryTokens) {
      const matches = fuzzyMatchTerms(qToken, vocab, maxEditDistance);
      for (const match of matches) {
        const postings = this.m2.postings(match.term);
        const distancePenalty = 1 / (1 + match.distance);
        for (let i = 0; i < postings.length; i++) {
          const docId = postings[i]!;
          const tf = this.m2.termFrequency(match.term, docId);
          const contrib = tf * distancePenalty;
          docRelevance.set(docId, (docRelevance.get(docId) ?? 0) + contrib);

          let termSet = docMatchedTerms.get(docId);
          if (termSet === undefined) {
            termSet = new Set<string>();
            docMatchedTerms.set(docId, termSet);
          }
          termSet.add(match.term);
        }
      }
    }

    const heap = new TopKMinHeap<FuzzySearchResult>(k, compareFuzzyResults);
    for (const [docId, relScore] of docRelevance) {
      const popularity = this.m2.documentScore(docId);
      const totalScore = relScore + popularityWeight * popularity;
      const matchedTerms = Array.from(docMatchedTerms.get(docId)!).sort();
      heap.push({
        docId,
        score: totalScore,
        popularity,
        matchedTerms,
      });
    }
    heap.assertInvariants();
    return heap.toSortedDescending();
  }

  public assertInvariants(): void {
    this.m2.assertInvariants();
  }
}
