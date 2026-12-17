import { describe, expect, it } from 'vitest';
import {
  medianOfMediansSelect,
  quickSelect,
  selectPercentile,
} from '../src/orderStats.js';

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('Order Statistics: Quickselect & BFPRT Median-of-Medians', () => {
  it('cocok dengan elemen ke-k terurut pada data acak, terbalik, dan penuh duplikat', () => {
    const rng = createRng(202611);
    const randomArr = Array.from({ length: 500 }, () => Math.floor(rng() * 1000) - 500);
    const reverseArr = Array.from({ length: 200 }, (_, i) => 200 - i);
    const dupArr = Array.from({ length: 300 }, () => Math.floor(rng() * 4));

    for (const arr of [randomArr, reverseArr, dupArr, [77]]) {
      const sorted = [...arr].sort((a, b) => a - b);
      const checkpoints = [0, Math.floor(arr.length / 4), Math.floor(arr.length / 2), arr.length - 1];
      for (const k of checkpoints) {
        expect(quickSelect(arr, k)).toBe(sorted[k]);
        expect(medianOfMediansSelect(arr, k)).toBe(sorted[k]);
      }
    }
  });

  it('menghitung selectPercentile dan memvalidasi batas indeks', () => {
    const data = [10, 50, 30, 20, 40];
    expect(selectPercentile(data, 0)).toBe(10);
    expect(selectPercentile(data, 50)).toBe(30);
    expect(selectPercentile(data, 100)).toBe(50);

    expect(() => quickSelect([], 0)).toThrow(RangeError);
    expect(() => medianOfMediansSelect([1, 2], 2)).toThrow(RangeError);
    expect(() => selectPercentile(data, 101)).toThrow(RangeError);
  });
});
