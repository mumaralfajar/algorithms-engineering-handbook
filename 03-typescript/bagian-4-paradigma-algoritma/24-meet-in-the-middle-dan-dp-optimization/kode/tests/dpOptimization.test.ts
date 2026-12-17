import { describe, expect, it } from 'vitest';
import {
  meetInTheMiddleMaxSubsetSum,
  MonotonicConvexHullTrick,
  partitionArrayMinSquaredSum,
} from '../src/dpOptimization.js';

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x1_0000_0000;
  };
}

function bruteForceSubsetSum(weights: readonly number[], capacity: number): number {
  const n = weights.length;
  let best = 0;
  const total = 1 << n;
  for (let mask = 0; mask < total; mask++) {
    let sum = 0;
    for (let i = 0; i < n; i++) {
      if ((mask & (1 << i)) !== 0) {
        sum += weights[i]!;
      }
    }
    if (sum <= capacity && sum > best) {
      best = sum;
    }
  }
  return best;
}

function naivePartitionDp(values: readonly number[], k: number): number {
  const n = values.length;
  const prefix = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) {
    prefix[i + 1] = prefix[i]! + values[i]!;
  }
  const dp: number[][] = Array.from({ length: k + 1 }, () =>
    new Array(n + 1).fill(Number.POSITIVE_INFINITY)
  );
  dp[0]![0] = 0;
  for (let part = 1; part <= k; part++) {
    for (let i = part; i <= n; i++) {
      for (let s = part - 1; s < i; s++) {
        const seg = prefix[i]! - prefix[s]!;
        const cand = dp[part - 1]![s]! + seg * seg;
        if (cand < dp[part]![i]!) {
          dp[part]![i] = cand;
        }
      }
    }
  }
  return dp[k]![n]!;
}

describe('M24 Meet-in-the-Middle & DP Optimization', () => {
  it('differential oracle: Meet-in-the-Middle cocok dengan brute-force dan menangani n=32', () => {
    const rng = createRng(202624);
    const w16 = Array.from({ length: 16 }, () => 10 + Math.floor(rng() * 500));
    const cap16 = 2100;
    expect(meetInTheMiddleMaxSubsetSum(w16, cap16)).toBe(bruteForceSubsetSum(w16, cap16));

    const w32 = Array.from({ length: 32 }, (_, i) => (i + 1) * 1009);
    const cap32 = 150000;
    const res32 = meetInTheMiddleMaxSubsetSum(w32, cap32);
    expect(res32).toBeLessThanOrEqual(cap32);
    expect(res32).toBeGreaterThan(140000);
  });

  it('differential oracle: MonotonicConvexHullTrick dengan BigInt eksak melampaui 2^53', () => {
    const rng = createRng(8824);
    const cht = new MonotonicConvexHullTrick();
    const lines: { m: bigint; b: bigint }[] = [];

    let slope = 1_000_000_000_000n;
    for (let i = 0; i < 120; i++) {
      slope -= BigInt(Math.floor(rng() * 1_000_000));
      const intercept = BigInt(Math.floor(rng() * 10_000_000_000)) * 1_000_000n;
      cht.addLine(slope, intercept);
      lines.push({ m: slope, b: intercept });
    }

    let x = -500_000_000n;
    for (let q = 0; q < 100; q++) {
      x += BigInt(10_000_000 + Math.floor(rng() * 5_000_000));
      let oracle = lines[0]!.m * x + lines[0]!.b;
      for (let i = 1; i < lines.length; i++) {
        const val = lines[i]!.m * x + lines[i]!.b;
        if (val < oracle) {
          oracle = val;
        }
      }
      expect(cht.queryMonotonic(x)).toBe(oracle);
      expect(cht.queryArbitrary(x)).toBe(oracle);
    }
  });

  it('differential oracle: Divide-and-Conquer DP O(kn log n) cocok dengan DP naif O(kn^2)', () => {
    const rng = createRng(4424);
    for (let tc = 0; tc < 20; tc++) {
      const n = 5 + Math.floor(rng() * 36);
      const k = 1 + Math.floor(rng() * Math.min(8, n));
      const values = Array.from({ length: n }, () => Math.floor(rng() * 25));
      expect(partitionArrayMinSquaredSum(values, k)).toBe(naivePartitionDp(values, k));
    }
  });
});
