import { describe, expect, it } from 'vitest';
import {
  AhoCorasickAutomaton,
  buildLcpArray,
  buildSuffixArray,
  type PatternMatch,
} from '../src/advancedString.js';

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x1_0000_0000;
  };
}

describe('M32 Aho-Corasick, Suffix Array & Kasai LCP', () => {
  it('differential oracle: Aho-Corasick cocok dengan pencocokan multi-pola naif', () => {
    const patterns = ['he', 'she', 'his', 'hers', 'a', 'aa', 'aaa'];
    const ac = AhoCorasickAutomaton.build(patterns);
    const text = 'ushersaaahehis';

    const expected: PatternMatch[] = [];
    for (let pIdx = 0; pIdx < patterns.length; pIdx++) {
      const pat = patterns[pIdx]!;
      for (let i = 0; i <= text.length - pat.length; i++) {
        if (text.startsWith(pat, i)) {
          expected.push({ startIndex: i, patternIndex: pIdx });
        }
      }
    }
    expected.sort((a, b) =>
      a.startIndex !== b.startIndex
        ? a.startIndex - b.startIndex
        : a.patternIndex - b.patternIndex
    );

    expect(ac.findAllMatches(text)).toEqual(expected);
  });

  it('differential oracle: Suffix Array O(n log n) dan Kasai LCP cocok dengan acuan naif', () => {
    const rng = createRng(202632);
    const samples = ['banana', 'mississippi', 'aaaaaa'];
    for (let tc = 0; tc < 25; tc++) {
      const n = 2 + Math.floor(rng() * 43);
      let s = '';
      for (let i = 0; i < n; i++) {
        s += String.fromCharCode(97 + Math.floor(rng() * 4));
      }
      samples.push(s);
    }

    for (const s of samples) {
      const expectedSa = Array.from({ length: s.length }, (_, i) => i).sort((i, j) => {
        const a = s.slice(i);
        const b = s.slice(j);
        return a < b ? -1 : a > b ? 1 : 0;
      });
      const sa = Array.from(buildSuffixArray(s));
      expect(sa).toEqual(expectedSa);

      const expectedLcp: number[] = [];
      for (let i = 0; i < s.length - 1; i++) {
        const a = s.slice(sa[i]!);
        const b = s.slice(sa[i + 1]!);
        let k = 0;
        while (k < a.length && k < b.length && a[k] === b[k]) k++;
        expectedLcp.push(k);
      }
      expect(Array.from(buildLcpArray(s, buildSuffixArray(s)))).toEqual(expectedLcp);
    }
  });
});
