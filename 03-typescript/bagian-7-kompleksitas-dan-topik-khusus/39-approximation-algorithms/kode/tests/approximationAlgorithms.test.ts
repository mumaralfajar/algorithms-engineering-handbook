import { describe, expect, it } from 'vitest';
import {
  knapsackFptas,
  metricTsp2Approx,
  vertexCover2Approx,
  type Edge,
  type KnapsackItem,
} from '../src/approximationAlgorithms.js';

function exactMinVertexCover(n: number, edges: readonly Edge[]): number {
  let best = n;
  for (let mask = 0; mask < 1 << n; mask++) {
    let bits = 0;
    for (let i = 0; i < n; i++) {
      if ((mask & (1 << i)) !== 0) bits++;
    }
    if (bits >= best) continue;
    let ok = true;
    for (const e of edges) {
      if ((mask & (1 << e.u)) === 0 && (mask & (1 << e.v)) === 0) {
        ok = false;
        break;
      }
    }
    if (ok) best = bits;
  }
  return best;
}

function exactHeldKarpTsp(dist: readonly (readonly number[])[]): number {
  const n = dist.length;
  const full = 1 << n;
  const dp: number[][] = Array.from({ length: full }, () => Array<number>(n).fill(Infinity));
  dp[1]![0] = 0;
  for (let mask = 1; mask < full; mask++) {
    for (let u = 0; u < n; u++) {
      if ((mask & (1 << u)) === 0 || !Number.isFinite(dp[mask]![u])) continue;
      for (let v = 0; v < n; v++) {
        if ((mask & (1 << v)) !== 0) continue;
        const next = mask | (1 << v);
        dp[next]![v] = Math.min(dp[next]![v]!, dp[mask]![u]! + dist[u]![v]!);
      }
    }
  }
  let best = Infinity;
  for (let u = 1; u < n; u++) {
    best = Math.min(best, dp[full - 1]![u]! + dist[u]![0]!);
  }
  return best;
}

function exactKnapsack(items: readonly KnapsackItem[], capacity: number): number {
  const dp = new Int32Array(capacity + 1);
  for (const item of items) {
    for (let w = capacity; w >= item.weight; w--) {
      dp[w] = Math.max(dp[w]!, dp[w - item.weight]! + item.value);
    }
  }
  return dp[capacity]!;
}

describe('ApproximationAlgorithms', () => {
  it('Vertex Cover 2-Approx mencakup semua sisi dan <= 2 * OPT', () => {
    const n = 6;
    const edges: Edge[] = [
      { u: 0, v: 1 },
      { u: 1, v: 2 },
      { u: 2, v: 3 },
      { u: 3, v: 4 },
      { u: 4, v: 5 },
      { u: 1, v: 4 },
    ];
    const approx = vertexCover2Approx(n, edges);
    const set = new Set(approx);
    for (const e of edges) {
      expect(set.has(e.u) || set.has(e.v)).toBe(true);
    }
    expect(approx.length).toBeLessThanOrEqual(2 * exactMinVertexCover(n, edges));
  });

  it('Metric TSP 2-Approx mengunjungi seluruh simpul dan <= 2 * OPT', () => {
    const xs = [0, 2, 5, 6, 3, 1];
    const ys = [0, 4, 3, 0, -2, -1];
    const n = xs.length;
    const dist: number[][] = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (__, j) => Math.hypot(xs[i]! - xs[j]!, ys[i]! - ys[j]!))
    );
    const approx = metricTsp2Approx(dist);
    expect(new Set(approx.tour).size).toBe(n);
    const opt = exactHeldKarpTsp(dist);
    expect(approx.totalCost).toBeLessThanOrEqual(2 * opt + 1e-9);
    expect(approx.totalCost).toBeGreaterThanOrEqual(opt - 1e-9);
  });

  it('Knapsack FPTAS memenuhi jaminan (1 - epsilon) * OPT', () => {
    const items: KnapsackItem[] = [
      { weight: 12, value: 24 },
      { weight: 7, value: 13 },
      { weight: 11, value: 23 },
      { weight: 8, value: 15 },
      { weight: 9, value: 16 },
    ];
    const capacity = 26;
    const opt = exactKnapsack(items, capacity);
    for (const eps of [0.5, 0.2, 0.1]) {
      const res = knapsackFptas(items, capacity, eps);
      expect(res.totalWeight).toBeLessThanOrEqual(capacity);
      expect(res.totalValue).toBeGreaterThanOrEqual((1 - eps) * opt - 1e-9);
    }
  });
});
