import { describe, expect, it } from 'vitest';
import { SearchEngineM5 } from '../src/searchEngineM5.js';
import {
  AhoCorasickScanner,
  buildSuffixArrayAndLcp,
  countSubstringOccurrences,
  kmpSearch,
} from '../src/stringSearchM5.js';

describe('SearchEngineM5', () => {
  it('kmpSearch cocok dengan pencarian naif termasuk pola bertumpuk', () => {
    const text = 'ababaababa';
    const pattern = 'aba';
    const naive: number[] = [];
    for (let idx = text.indexOf(pattern); idx !== -1; idx = text.indexOf(pattern, idx + 1)) {
      naive.push(idx);
    }
    expect(kmpSearch(text, pattern)).toEqual(naive);
  });

  it('AhoCorasickScanner mendeteksi seluruh kemunculan multi-frasa bertumpuk', () => {
    const scanner = new AhoCorasickScanner();
    for (const p of ['he', 'she', 'his', 'hers']) {
      scanner.addPattern(p);
    }
    scanner.build();
    const matches = scanner.scan('ushers');
    const summary = matches.map((m) => `${m.pattern}@${m.start}`).sort();
    expect(summary).toEqual(['he@2', 'hers@2', 'she@1']);
  });

  it('buildSuffixArrayAndLcp memenuhi invariant leksikografis, Kasai LCP, dan count', () => {
    const text = 'banana$';
    const { suffixArray, lcp } = buildSuffixArrayAndLcp(text);
    expect(suffixArray.length).toBe(text.length);

    for (let i = 0; i + 1 < suffixArray.length; i++) {
      const s1 = text.slice(suffixArray[i]!);
      const s2 = text.slice(suffixArray[i + 1]!);
      expect(s1 < s2).toBe(true);

      let common = 0;
      while (common < s1.length && common < s2.length && s1[common] === s2[common]) {
        common++;
      }
      expect(lcp[i]).toBe(common);
    }
    expect(countSubstringOccurrences(text, suffixArray, 'ana')).toBe(2);
    expect(countSubstringOccurrences(text, suffixArray, 'nan')).toBe(1);
    expect(countSubstringOccurrences(text, suffixArray, 'xyz')).toBe(0);
  });

  it('SearchEngineM5 mengintegrasikan BM25, KMP, Aho-Corasick, Suffix Array, dan benchmark', () => {
    const engine = new SearchEngineM5();
    engine.indexDocument(1, 'Algoritma graf Dijkstra dan A star untuk rute tercepat');
    engine.indexDocument(2, 'Struktur data B tree dan LSM tree pada storage engine');
    engine.indexDocument(3, 'Algoritma pencarian string KMP dan Aho Corasick serta BM25');
    engine.addCitationLink(1, 3);
    engine.addCitationLink(2, 3);
    engine.recomputePageRank({ maxIterations: 200 });
    engine.assertInvariants();

    const bm25Results = engine.searchBm25TopK('algoritma pencarian string', 3);
    expect(bm25Results.length).toBeGreaterThan(0);
    expect(bm25Results[0]!.docId).toBe(3);

    const phraseMatches = engine.scanDocumentPhrases(3, ['aho corasick', 'kmp']);
    expect(phraseMatches.map((m) => m.pattern).sort()).toEqual(['aho corasick', 'kmp']);

    expect(engine.findExactPatternInDocument(1, 'dijkstra').length).toBe(1);

    const suffixIdx = engine.buildDocumentSuffixIndex(3);
    expect(suffixIdx.suffixArray.length).toBeGreaterThan(0);

    const bench = engine.runSearchBenchmark(['algoritma', 'storage engine', 'kmp'], 4);
    expect(bench.totalQueries).toBe(12);
    expect(bench.elapsedMs).toBeGreaterThan(0);
    expect(bench.checksum).toBeGreaterThan(0);
  });
});
