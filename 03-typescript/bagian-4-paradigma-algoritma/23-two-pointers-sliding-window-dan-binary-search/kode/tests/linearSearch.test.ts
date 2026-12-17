import { describe, expect, it } from 'vitest';
import {
  longestSubarraySumAtMost,
  lowerBound,
  minCapacityToShipWithinDays,
  upperBound,
} from '../src/linearSearch.js';

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x1_0000_0000;
  };
}

function bruteForceLongestSubarray(values: readonly number[], maxSum: number): number {
  let best = 0;
  for (let i = 0; i < values.length; i++) {
    let sum = 0;
    for (let j = i; j < values.length; j++) {
      sum += values[j]!;
      if (sum <= maxSum) {
        const len = j - i + 1;
        if (len > best) {
          best = len;
        }
      } else {
        break;
      }
    }
  }
  return best;
}

function linearCapacityOracle(weights: readonly number[], days: number): number {
  if (weights.length === 0) return 0;
  let cap = Math.max(...weights);
  while (true) {
    let usedDays = 1;
    let load = 0;
    for (const w of weights) {
      if (load + w > cap) {
        usedDays++;
        load = w;
      } else {
        load += w;
      }
    }
    if (usedDays <= days) {
      return cap;
    }
    cap++;
  }
}

describe('M23 Two Pointers, Sliding Window & Binary Search on Answer', () => {
  it('differential oracle: longestSubarraySumAtMost cocok dengan brute-force O(n^2)', () => {
    const rng = createRng(202623);
    for (let tc = 0; tc < 40; tc++) {
      const n = Math.floor(rng() * 30);
      const values = Array.from({ length: n }, () => Math.floor(rng() * 10));
      const maxSum = Math.floor(rng() * 30);
      expect(longestSubarraySumAtMost(values, maxSum)).toBe(
        bruteForceLongestSubarray(values, maxSum)
      );
    }
    expect(longestSubarraySumAtMost([0, 0, 5, 0], 0)).toBe(2);
    expect(() => longestSubarraySumAtMost([1, -1, 2], 2)).toThrow(RangeError);
  });

  it('lowerBound dan upperBound menjaga invariant interval setengah terbuka [lo, hi)', () => {
    const arr = [2, 4, 4, 4, 7, 9, 9];
    expect(lowerBound(arr, 4)).toBe(1);
    expect(upperBound(arr, 4)).toBe(4);
    expect(upperBound(arr, 4) - lowerBound(arr, 4)).toBe(3);

    expect(lowerBound(arr, 1)).toBe(0);
    expect(upperBound(arr, 1)).toBe(0);
    expect(lowerBound(arr, 10)).toBe(arr.length);
    expect(upperBound(arr, 10)).toBe(arr.length);
    expect(lowerBound([], 5)).toBe(0);
  });

  it('differential oracle: minCapacityToShipWithinDays cocok dengan linear scan', () => {
    const rng = createRng(9923);
    for (let tc = 0; tc < 25; tc++) {
      const n = 1 + Math.floor(rng() * 15);
      const weights = Array.from({ length: n }, () => 1 + Math.floor(rng() * 20));
      const days = 1 + Math.floor(rng() * n);
      expect(minCapacityToShipWithinDays(weights, days)).toBe(
        linearCapacityOracle(weights, days)
      );
    }
    const sample = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    expect(minCapacityToShipWithinDays(sample, 1)).toBe(55);
    expect(minCapacityToShipWithinDays(sample, sample.length)).toBe(10);
  });
});
