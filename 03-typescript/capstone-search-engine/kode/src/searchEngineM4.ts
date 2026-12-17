import { computePageRank, type PageRankOptions, type PageRankResult } from './documentPageRank.js';
import type { FuzzyTermMatch } from './fuzzyMatcher.js';
import type { AutocompleteSuggestion } from './radixAutocomplete.js';
import { SearchEngineM3 } from './searchEngineM3.js';
import { TopKMinHeap } from './topKMinHeap.js';

export interface AuthoritySearchOptions {
  readonly k?: number;
  readonly maxEditDistance?: number;
  readonly popularityWeight?: number;
  readonly pageRankWeight?: number;
}

export interface AuthoritySearchResult {
  readonly docId: number;
  readonly score: number;
  readonly popularity: number;
  readonly pageRank: number;
  readonly matchedTerms: readonly string[];
}

function compareAuthorityResults(a: AuthoritySearchResult, b: AuthoritySearchResult): number {
  if (Math.abs(a.score - b.score) > 1e-12) {
    return a.score - b.score;
  }
  if (Math.abs(a.pageRank - b.pageRank) > 1e-12) {
    return a.pageRank - b.pageRank;
  }
  if (a.popularity !== b.popularity) {
    return a.popularity - b.popularity;
  }
  return b.docId - a.docId;
}

/**
 * Fasad Capstone Mini Full-Text Search Engine Milestone M4:
 * SearchEngineM3 (Inverted Index + Radix Autocomplete + Fenwick Popularity + Fuzzy DP + Top-K)
 * + Document Authority PageRank (Power Iteration).
 */
export class SearchEngineM4 {
  private readonly m3: SearchEngineM3;
  private readonly docIds = new Set<number>();
  private readonly links: [number, number][] = [];
  private pageRankScores = new Map<number, number>();
  private lastTotalMass = 0;

  public constructor(
    options: { maxDocuments?: number; stopWords?: ReadonlySet<string> } = {}
  ) {
    this.m3 = new SearchEngineM3(options);
  }

  public get documentCount(): number {
    return this.m3.documentCount;
  }

  public indexDocument(docId: number, text: string): void {
    this.m3.indexDocument(docId, text);
    this.docIds.add(docId);
  }

  public addCitationLink(fromDocId: number, toDocId: number): void {
    this.links.push([fromDocId, toDocId]);
  }

  public recordClick(docId: number, weight = 1): void {
    this.m3.recordClick(docId, weight);
  }

  public autocompletePrefix(prefix: string, limit = 10): AutocompleteSuggestion[] {
    return this.m3.autocompletePrefix(prefix, limit);
  }

  public suggestCorrections(
    queryTerm: string,
    maxEditDistance = 2,
    limit = 5
  ): FuzzyTermMatch[] {
    return this.m3.suggestCorrections(queryTerm, maxEditDistance, limit);
  }

  public recomputePageRank(options?: PageRankOptions): PageRankResult {
    const res = computePageRank(Array.from(this.docIds), this.links, options);
    this.pageRankScores = new Map(res.scores);
    this.lastTotalMass = res.totalMass;
    return res;
  }

  public pageRankOf(docId: number): number {
    return this.pageRankScores.get(docId) ?? 0;
  }

  public searchRankedTopK(
    query: string,
    options: AuthoritySearchOptions = {}
  ): AuthoritySearchResult[] {
    const k = options.k ?? 10;
    const maxEditDistance = options.maxEditDistance ?? 1;
    const popularityWeight = options.popularityWeight ?? 0.25;
    const pageRankWeight = options.pageRankWeight ?? 10.0;

    if (!Number.isInteger(k) || k <= 0) {
      throw new RangeError(`k harus bilangan bulat positif: ${k}`);
    }
    if (this.docIds.size === 0) {
      return [];
    }
    if (this.pageRankScores.size !== this.docIds.size) {
      this.recomputePageRank();
    }

    const fuzzyCandidates = this.m3.searchFuzzyTopK(query, {
      k: this.docIds.size,
      maxEditDistance,
      popularityWeight,
    });

    const heap = new TopKMinHeap<AuthoritySearchResult>(k, compareAuthorityResults);
    for (const item of fuzzyCandidates) {
      const pr = this.pageRankOf(item.docId);
      heap.push({
        docId: item.docId,
        score: item.score + pageRankWeight * pr,
        popularity: item.popularity,
        pageRank: pr,
        matchedTerms: item.matchedTerms,
      });
    }
    heap.assertInvariants();
    return heap.toSortedDescending();
  }

  public assertInvariants(): void {
    this.m3.assertInvariants();
    if (this.docIds.size > 0 && this.pageRankScores.size === this.docIds.size) {
      if (Math.abs(this.lastTotalMass - 1.0) > 1e-6) {
        throw new Error(`Invariant PageRank gagal: totalMass = ${this.lastTotalMass}`);
      }
    }
  }
}
