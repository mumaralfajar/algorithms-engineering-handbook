import { describe, expect, it } from 'vitest';
import { computePageRank } from '../src/documentPageRank.js';
import { SearchEngineM4 } from '../src/searchEngineM4.js';

describe('Capstone Search Engine M4 (PageRank Graph Authority)', () => {
  it('computePageRank menjaga kekekalan massa = 1.0 dan memberi skor tertinggi ke authority', () => {
    // Dokumen 1, 2, 3, 4 semuanya mengutip Dokumen 0; Dokumen 4 adalah dangling node
    const docs = [0, 1, 2, 3, 4];
    const links: [number, number][] = [
      [1, 0],
      [2, 0],
      [3, 0],
      [0, 1],
      [2, 3],
    ];
    const pr = computePageRank(docs, links, {
      dampingFactor: 0.85,
      maxIterations: 200,
      tolerance: 1e-11,
    });

    expect(Math.abs(pr.totalMass - 1.0)).toBeLessThanOrEqual(1e-7);
    expect(pr.residualL1).toBeLessThan(1e-10);
    expect(pr.scores.get(0)!).toBeGreaterThan(pr.scores.get(1)!);
    expect(pr.scores.get(0)!).toBeGreaterThan(pr.scores.get(4)!);
  });

  it('SearchEngineM4 memprioritaskan dokumen berotoritas tinggi pada query identik & fuzzy', () => {
    const engine = new SearchEngineM4();
    engine.indexDocument(1, 'Graph algorithms and PageRank ranking');
    engine.indexDocument(2, 'Graph algorithms and PageRank ranking');
    engine.indexDocument(3, 'Graph algorithms and PageRank ranking');
    engine.indexDocument(4, 'Inverted index and postings');

    // Dokumen 1 & 3 mengutip Dokumen 2
    engine.addCitationLink(1, 2);
    engine.addCitationLink(3, 2);
    engine.addCitationLink(4, 2);

    const pr = engine.recomputePageRank();
    expect(Math.abs(pr.totalMass - 1.0)).toBeLessThanOrEqual(1e-7);

    const results = engine.searchRankedTopK('graf algoritm', {
      k: 2,
      maxEditDistance: 2,
      pageRankWeight: 10.0,
    });
    expect(results.length).toBe(2);
    expect(results[0]!.docId).toBe(2);
    expect(results[0]!.pageRank).toBeGreaterThan(results[1]!.pageRank);

    engine.assertInvariants();
  });
});
