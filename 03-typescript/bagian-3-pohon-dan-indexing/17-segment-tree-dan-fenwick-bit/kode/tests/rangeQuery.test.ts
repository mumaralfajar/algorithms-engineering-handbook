import { describe, expect, it } from 'vitest';
import { FenwickTree } from '../src/fenwickTree.js';
import { LazySegmentTree } from '../src/lazySegmentTree.js';

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('LazySegmentTree & FenwickTree (Int32Array)', () => {
  it('LazySegmentTree lolos fuzz oracle 2.000 operasi vs brute-force', () => {
    const rng = createRng(202617);
    const n = 80;
    const oracle = Array.from({ length: n }, () => Math.floor(rng() * 100) - 50);
    const seg = new LazySegmentTree(oracle);

    for (let step = 0; step < 2000; step++) {
      const a = Math.floor(rng() * n);
      const b = Math.floor(rng() * n);
      const l = Math.min(a, b);
      const r = Math.max(a, b);
      const op = Math.floor(rng() * 3);

      if (op === 0) {
        const delta = Math.floor(rng() * 41) - 20;
        seg.rangeAdd(l, r, delta);
        for (let i = l; i <= r; i++) oracle[i] = oracle[i]! + delta;
      } else if (op === 1) {
        let exp = 0;
        for (let i = l; i <= r; i++) exp += oracle[i]!;
        expect(seg.querySum(l, r)).toBe(exp);
      } else {
        let exp = -Infinity;
        for (let i = l; i <= r; i++) exp = Math.max(exp, oracle[i]!);
        expect(seg.queryMax(l, r)).toBe(exp);
      }
    }
  });

  it('FenwickTree lolos fuzz oracle 1.500 operasi & lowerBoundPrefix', () => {
    const rng = createRng(2026177);
    const n = 64;
    const oracle = Array.from({ length: n }, () => 1 + Math.floor(rng() * 19));
    const bit = new FenwickTree(oracle);

    for (let step = 0; step < 1500; step++) {
      if (rng() < 0.5) {
        const idx = Math.floor(rng() * n);
        const delta = Math.floor(rng() * 15);
        bit.add(idx, delta);
        oracle[idx] = oracle[idx]! + delta;
      } else {
        const a = Math.floor(rng() * n);
        const b = Math.floor(rng() * n);
        const l = Math.min(a, b);
        const r = Math.max(a, b);
        let exp = 0;
        for (let i = l; i <= r; i++) exp += oracle[i]!;
        expect(bit.rangeSum(l, r)).toBe(exp);
      }
    }

    const total = bit.prefixSum(n - 1);
    expect(bit.lowerBoundPrefix(1)).toBe(0);
    expect(bit.lowerBoundPrefix(total + 1)).toBe(n);
  });
});
