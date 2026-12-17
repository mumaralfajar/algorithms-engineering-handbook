import { describe, expect, it } from 'vitest';
import { PopularityFenwick } from '../src/popularityFenwick.js';
import { SearchEngineM2 } from '../src/searchEngineM2.js';

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('Capstone Full-Text Search Engine M2', () => {
  it('PopularityFenwick lolos fuzz oracle 1.500 operasi vs brute-force', () => {
    const rng = createRng(20260302);
    const n = 100;
    const fenwick = new PopularityFenwick(n);
    const oracle = new Int32Array(n);

    for (let step = 0; step < 1500; step++) {
      if (rng() < 0.55) {
        const docId = Math.floor(rng() * n);
        const w = 1 + Math.floor(rng() * 10);
        fenwick.recordClick(docId, w);
        oracle[docId] = oracle[docId]! + w;
      } else {
        const a = Math.floor(rng() * n);
        const b = Math.floor(rng() * n);
        const l = Math.min(a, b);
        const r = Math.max(a, b);
        let exp = 0;
        for (let i = l; i <= r; i++) exp += oracle[i]!;
        expect(fenwick.rangeScore(l, r)).toBe(exp);
      }
    }
  });

  it('mengintegrasikan autocomplete Radix Tree, pembaruan dokumen, dan ranking popularitas', () => {
    const engine = new SearchEngineM2({ maxDocuments: 100 });
    engine.indexDocument(1, 'algorithmic complexity and radix tree');
    engine.indexDocument(2, 'algorithms handbook with fenwick tree');
    engine.indexDocument(3, 'algorithmic search and autocomplete');
    engine.indexDocument(3, 'algorithmic search with radix index'); // re-index doc 3

    engine.assertInvariants();

    const suggestions = engine.autocompletePrefix('alg', 5);
    expect(suggestions.map((s) => s.term)).toEqual(['algorithmic', 'algorithms']);
    expect(suggestions[0]?.weight).toBe(2);
    expect(suggestions[1]?.weight).toBe(1);
    expect(engine.autocompletePrefix('autocomp', 5)).toEqual([]);

    engine.recordClick(3, 20);
    engine.recordClick(1, 5);
    const ranked = engine.searchAndByPopularity('algorithmic radix');
    expect(ranked).toEqual([
      { docId: 3, popularity: 20 },
      { docId: 1, popularity: 5 },
    ]);
    expect(engine.popularityRangeSum(1, 3)).toBe(25);
  });
});
