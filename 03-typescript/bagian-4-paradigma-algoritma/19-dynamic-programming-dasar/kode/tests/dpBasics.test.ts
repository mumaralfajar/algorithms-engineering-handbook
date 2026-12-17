import { describe, expect, it } from 'vitest';
import {
  editDistance,
  knapsack01Memoized,
  knapsack01WithItems,
  lcsWithReconstruction,
} from '../src/dpBasics.js';

function isSubsequence(sub: string, full: string): boolean {
  let j = 0;
  for (let i = 0; i < full.length && j < sub.length; i++) {
    if (full[i] === sub[j]) {
      j++;
    }
  }
  return j === sub.length;
}

function bruteForceKnapsack(
  weights: readonly number[],
  values: readonly number[],
  capacity: number
): number {
  const n = weights.length;
  let best = 0;
  const totalMasks = 1 << n;
  for (let mask = 0; mask < totalMasks; mask++) {
    let wSum = 0;
    let vSum = 0;
    for (let i = 0; i < n; i++) {
      if ((mask & (1 << i)) !== 0) {
        wSum += weights[i]!;
        vSum += values[i]!;
      }
    }
    if (wSum <= capacity && vSum > best) {
      best = vSum;
    }
  }
  return best;
}

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x1_0000_0000;
  };
}

describe('M19 Dynamic Programming Dasar', () => {
  it('menghitung dan merekonstruksi LCS klasik CLRS dengan benar', () => {
    const a = 'ABCBDAB';
    const b = 'BDCABA';
    const res = lcsWithReconstruction(a, b);
    expect(res.length).toBe(4);
    expect(res.subsequence.length).toBe(4);
    expect(isSubsequence(res.subsequence, a)).toBe(true);
    expect(isSubsequence(res.subsequence, b)).toBe(true);

    expect(lcsWithReconstruction('', 'XYZ')).toEqual({ length: 0, subsequence: '' });
  });

  it('differential oracle: 0/1 Knapsack bottom-up dan memoized cocok dengan brute-force', () => {
    const rng = createRng(202619);
    for (let tc = 0; tc < 30; tc++) {
      const n = 1 + Math.floor(rng() * 12);
      const weights: number[] = [];
      const values: number[] = [];
      for (let i = 0; i < n; i++) {
        weights.push(Math.floor(rng() * 15));
        values.push(1 + Math.floor(rng() * 50));
      }
      const capacity = Math.floor(rng() * 35);

      const oracle = bruteForceKnapsack(weights, values, capacity);
      const bottomUp = knapsack01WithItems(weights, values, capacity);
      const topDown = knapsack01Memoized(weights, values, capacity);

      expect(bottomUp.maxValue).toBe(oracle);
      expect(topDown).toBe(oracle);

      let chosenWeight = 0;
      let chosenValue = 0;
      for (let k = 0; k < bottomUp.selectedIndices.length; k++) {
        const idx = bottomUp.selectedIndices[k]!;
        if (k > 0) {
          expect(idx).toBeGreaterThan(bottomUp.selectedIndices[k - 1]!);
        }
        chosenWeight += weights[idx]!;
        chosenValue += values[idx]!;
      }
      expect(chosenWeight).toBeLessThanOrEqual(capacity);
      expect(chosenValue).toBe(bottomUp.maxValue);
    }
  });

  it('memvalidasi editDistance termasuk simetri dan ketaksamaan segitiga', () => {
    expect(editDistance('kitten', 'sitting')).toBe(3);
    expect(editDistance('', 'abc')).toBe(3);
    expect(editDistance('abc', '')).toBe(3);
    expect(editDistance('algorithm', 'algorithm')).toBe(0);

    const pairs: [string, string, string][] = [
      ['sunday', 'saturday', 'stay'],
      ['dynamic', 'programming', 'pragmatic'],
      ['search', 'reach', 'speech'],
    ];
    for (const [x, y, z] of pairs) {
      expect(editDistance(x, y)).toBe(editDistance(y, x));
      expect(editDistance(x, z)).toBeLessThanOrEqual(editDistance(x, y) + editDistance(y, z));
    }
  });
});
