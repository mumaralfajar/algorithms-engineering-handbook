import { describe, expect, it } from 'vitest';
import { fuzzyMatchTerms, levenshteinDistance } from '../src/fuzzyMatcher.js';
import { SearchEngineM3 } from '../src/searchEngineM3.js';
import { TopKMinHeap } from '../src/topKMinHeap.js';

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x1_0000_0000;
  };
}

describe('Capstone Search Engine M3 (Fuzzy DP & Top-K Min-Heap)', () => {
  it('levenshteinDistance akurat termasuk early cutoff maxDistance dan properti metrik', () => {
    expect(levenshteinDistance('algorithm', 'algoritm')).toBe(1);
    expect(levenshteinDistance('kitten', 'sitting')).toBe(3);
    expect(levenshteinDistance('search', 'search')).toBe(0);
    expect(levenshteinDistance('abcdef', 'abc', 2)).toBe(3); // length cutoff -> maxDistance + 1
    expect(levenshteinDistance('abcdef', 'abxyef', 1)).toBe(2);

    const matches = fuzzyMatchTerms('algoritm', ['algorithm', 'logarithm', 'binary', 'algrtm'], 2);
    expect(matches.map((m) => m.term)).toEqual(['algorithm', 'algrtm']);
    expect(matches[0]!.distance).toBe(1);
    expect(matches[1]!.distance).toBe(2);
  });

  it('differential oracle: TopKMinHeap pada 1000 item acak cocok dengan full sort', () => {
    const rng = createRng(202603);
    const items: { id: number; score: number }[] = [];
    const k = 10;
    const heap = new TopKMinHeap<{ id: number; score: number }>(k, (a, b) =>
      a.score !== b.score ? a.score - b.score : b.id - a.id
    );

    for (let i = 0; i < 1000; i++) {
      const item = { id: i, score: Math.floor(rng() * 5000) };
      items.push(item);
      heap.push(item);
    }

    heap.assertInvariants();
    expect(heap.size).toBe(k);

    const expectedTopK = [...items]
      .sort((a, b) => (b.score !== a.score ? b.score - a.score : a.id - b.id))
      .slice(0, k);
    expect(heap.toSortedDescending()).toEqual(expectedTopK);
  });

  it('SearchEngineM3 mengoreksi typo dan memeringkat Top-K dengan popularitas', () => {
    const engine = new SearchEngineM3();
    engine.indexDocument(1, 'Dynamic programming and graph algorithm basics');
    engine.indexDocument(2, 'Dynamic programming optimization with convex hull');
    engine.indexDocument(3, 'Binary search and sliding window');
    engine.indexDocument(4, 'Algorithm design manual');

    engine.recordClick(2, 5);
    engine.recordClick(1, 1);

    const corrections = engine.suggestCorrections('algoritm', 2, 3);
    expect(corrections[0]?.term).toBe('algorithm');

    const results = engine.searchFuzzyTopK('dynamik programing', {
      k: 2,
      maxEditDistance: 2,
      popularityWeight: 0.25,
    });
    expect(results.length).toBe(2);
    expect(results[0]!.docId).toBe(2);
    expect(results[1]!.docId).toBe(1);
    expect(results[0]!.matchedTerms).toEqual(['dynamic', 'programming']);

    engine.assertInvariants();
  });
});
