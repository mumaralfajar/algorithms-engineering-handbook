import { Bm25Index, type Bm25Options } from './bm25Scorer.js';
import type { PageRankOptions, PageRankResult } from './documentPageRank.js';
import { SearchEngineM4 } from './searchEngineM4.js';
import {
  AhoCorasickScanner,
  buildSuffixArrayAndLcp,
  kmpSearch,
  type PhraseMatch,
  type SuffixIndex,
} from './stringSearchM5.js';
import { tokenize } from './tokenizer.js';
import { TopKMinHeap } from './topKMinHeap.js';

export interface Bm25SearchResult {
  readonly docId: number;
  readonly bm25Score: number;
  readonly pageRank: number;
  readonly combinedScore: number;
}

export interface SearchBenchmarkSummary {
  readonly totalQueries: number;
  readonly elapsedMs: number;
  readonly checksum: number;
}

function compareBm25Results(a: Bm25SearchResult, b: Bm25SearchResult): number {
  if (Math.abs(a.combinedScore - b.combinedScore) > 1e-12) {
    return a.combinedScore - b.combinedScore;
  }
  return b.docId - a.docId;
}

/**
 * Fasad final Capstone Mini Full-Text Search Engine Milestone M5:
 * mengintegrasikan M1-M4 dengan BM25 scoring, KMP exact search,
 * Aho-Corasick multi-phrase scanning, Suffix Array + Kasai LCP, dan suite benchmark.
 */
export class SearchEngineM5 {
  private readonly m4: SearchEngineM4;
  private readonly bm25 = new Bm25Index();
  private readonly rawDocs = new Map<number, string>();
  private readonly stopWords: ReadonlySet<string> | undefined;

  public constructor(
    options: { maxDocuments?: number; stopWords?: ReadonlySet<string> } = {}
  ) {
    this.m4 = new SearchEngineM4(options);
    this.stopWords = options.stopWords;
  }

  public get documentCount(): number {
    return this.m4.documentCount;
  }

  public indexDocument(docId: number, text: string): void {
    this.m4.indexDocument(docId, text);
    const tokens = tokenize(text, this.stopWords);
    this.bm25.addDocument(docId, tokens);
    this.rawDocs.set(docId, text.normalize('NFKC').toLowerCase());
  }

  public addCitationLink(fromDocId: number, toDocId: number): void {
    this.m4.addCitationLink(fromDocId, toDocId);
  }

  public recordClick(docId: number, weight = 1): void {
    this.m4.recordClick(docId, weight);
  }

  public recomputePageRank(options?: PageRankOptions): PageRankResult {
    return this.m4.recomputePageRank(options);
  }

  public searchBm25TopK(
    query: string,
    k = 10,
    options: Bm25Options & { pageRankWeight?: number } = {}
  ): Bm25SearchResult[] {
    if (!Number.isInteger(k) || k <= 0) {
      throw new RangeError(`k harus bilangan bulat positif: ${k}`);
    }
    const qTokens = tokenize(query, this.stopWords);
    const bm25Scores = this.bm25.scoreQuery(qTokens, options);
    const prWeight = options.pageRankWeight ?? 2.0;

    const heap = new TopKMinHeap<Bm25SearchResult>(k, compareBm25Results);
    for (const [docId, bm25Score] of bm25Scores.entries()) {
      const pageRank = this.m4.pageRankOf(docId);
      heap.push({
        docId,
        bm25Score,
        pageRank,
        combinedScore: bm25Score + prWeight * pageRank,
      });
    }
    heap.assertInvariants();
    return heap.toSortedDescending();
  }

  public scanDocumentPhrases(docId: number, phrases: readonly string[]): PhraseMatch[] {
    const text = this.rawDocs.get(docId);
    if (text === undefined) {
      throw new RangeError(`Dokumen ${docId} tidak ditemukan.`);
    }
    const scanner = new AhoCorasickScanner();
    for (const p of phrases) {
      scanner.addPattern(p.normalize('NFKC').toLowerCase());
    }
    scanner.build();
    return scanner.scan(text);
  }

  public findExactPatternInDocument(docId: number, pattern: string): number[] {
    const text = this.rawDocs.get(docId);
    if (text === undefined) {
      throw new RangeError(`Dokumen ${docId} tidak ditemukan.`);
    }
    return kmpSearch(text, pattern.normalize('NFKC').toLowerCase());
  }

  public buildDocumentSuffixIndex(docId: number): SuffixIndex {
    const text = this.rawDocs.get(docId);
    if (text === undefined) {
      throw new RangeError(`Dokumen ${docId} tidak ditemukan.`);
    }
    return buildSuffixArrayAndLcp(text);
  }

  public runSearchBenchmark(queries: readonly string[], rounds = 5): SearchBenchmarkSummary {
    if (rounds <= 0) {
      throw new RangeError('rounds harus > 0.');
    }
    let checksum = 0;
    const t0 = Date.now();
    for (let r = 0; r < rounds; r++) {
      for (const q of queries) {
        const res = this.searchBm25TopK(q, 5);
        for (const item of res) {
          checksum += item.docId + Math.round(item.combinedScore * 100);
        }
      }
    }
    const elapsedMs = Math.max(1, Date.now() - t0);
    return {
      totalQueries: queries.length * rounds,
      elapsedMs,
      checksum,
    };
  }

  public assertInvariants(): void {
    this.m4.assertInvariants();
    if (this.bm25.documentCount !== this.rawDocs.size) {
      throw new Error('Invariant SearchEngineM5 gagal: jumlah dokumen tidak sinkron.');
    }
  }
}
