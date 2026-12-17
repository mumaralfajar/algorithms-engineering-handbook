import { describe, expect, it } from 'vitest';
import {
  kmpSearch,
  rabinKarpSearch,
  zAlgorithmSearch,
} from '../src/stringMatcher.js';

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x1_0000_0000;
  };
}

function naiveSearch(text: string, pattern: string): number[] {
  const res: number[] = [];
  if (pattern.length === 0 || pattern.length > text.length) return res;
  for (let i = 0; i <= text.length - pattern.length; i++) {
    if (text.startsWith(pattern, i)) res.push(i);
  }
  return res;
}

describe('M31 String Matching (KMP, Z-Algorithm & Rabin-Karp)', () => {
  it('differential oracle: KMP, Z-Algorithm dan Rabin-Karp cocok dengan naive search', () => {
    const rng = createRng(202631);
    for (let tc = 0; tc < 40; tc++) {
      const n = 1 + Math.floor(rng() * 120);
      const m = 1 + Math.floor(rng() * 7);
      let text = '';
      let pat = '';
      for (let i = 0; i < n; i++) text += rng() < 0.5 ? 'a' : 'b';
      for (let i = 0; i < m; i++) pat += rng() < 0.5 ? 'a' : 'b';

      const expected = naiveSearch(text, pat);
      expect(kmpSearch(text, pat)).toEqual(expected);
      expect(zAlgorithmSearch(text, pat)).toEqual(expected);
      expect(rabinKarpSearch(text, pat)).toEqual(expected);
    }
  });

  it('menangani pola tumpang tindih, pola kosong, dan pola melebihi teks', () => {
    expect(kmpSearch('aaaaa', 'aa')).toEqual([0, 1, 2, 3]);
    expect(zAlgorithmSearch('aaaaa', 'aa')).toEqual([0, 1, 2, 3]);
    expect(rabinKarpSearch('aaaaa', 'aa')).toEqual([0, 1, 2, 3]);

    expect(kmpSearch('abc', '')).toEqual([]);
    expect(kmpSearch('abc', 'abcdef')).toEqual([]);
    expect(zAlgorithmSearch('abc', 'abcdef')).toEqual([]);
    expect(rabinKarpSearch('abc', 'abcdef')).toEqual([]);
  });
});
