import { describe, expect, it } from 'vitest';
import {
  countNumbersWithDigitSum,
  heldKarpTsp,
  matrixChainOrder,
  sumOfDistancesInTree,
} from '../src/advancedDp.js';

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x1_0000_0000;
  };
}

function bfsSumOfDistancesOracle(n: number, edges: readonly [number, number][]): number[] {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) {
    adj[u]!.push(v);
    adj[v]!.push(u);
  }
  const result: number[] = [];
  for (let start = 0; start < n; start++) {
    const dist = new Int32Array(n).fill(-1);
    dist[start] = 0;
    const queue: number[] = [start];
    let head = 0;
    let total = 0;
    while (head < queue.length) {
      const u = queue[head++]!;
      for (const v of adj[u]!) {
        if (dist[v] === -1) {
          dist[v] = dist[u]! + 1;
          total += dist[v]!;
          queue.push(v);
        }
      }
    }
    result.push(total);
  }
  return result;
}

function bruteForceTspOracle(cost: readonly (readonly number[])[]): number {
  const n = cost.length;
  const vertices: number[] = [];
  for (let i = 1; i < n; i++) {
    vertices.push(i);
  }
  let best = Number.POSITIVE_INFINITY;

  const permute = (idx: number): void => {
    if (idx === vertices.length) {
      let total = cost[0]![vertices[0]!]!;
      for (let i = 0; i < vertices.length - 1; i++) {
        total += cost[vertices[i]!]![vertices[i + 1]!]!;
      }
      total += cost[vertices[vertices.length - 1]!]![0]!;
      if (total < best) {
        best = total;
      }
      return;
    }
    for (let i = idx; i < vertices.length; i++) {
      [vertices[idx], vertices[i]] = [vertices[i]!, vertices[idx]!];
      permute(idx + 1);
      [vertices[idx], vertices[i]] = [vertices[i]!, vertices[idx]!];
    }
  };

  permute(0);
  return best;
}

describe('M20 Dynamic Programming Lanjutan', () => {
  it('matrixChainOrder menghitung contoh klasik CLRS = 15125', () => {
    const res = matrixChainOrder([30, 35, 15, 5, 10, 20, 25]);
    expect(res.minMultiplications).toBe(15125);
    expect(res.parenthesization).toBe('((A1 x (A2 x A3)) x ((A4 x A5) x A6))');
  });

  it('differential oracle: sumOfDistancesInTree O(n) cocok dengan BFS O(n^2)', () => {
    const rng = createRng(202620);
    for (let tc = 0; tc < 20; tc++) {
      const n = 2 + Math.floor(rng() * 24);
      const edges: [number, number][] = [];
      for (let v = 1; v < n; v++) {
        const p = Math.floor(rng() * v);
        edges.push([p, v]);
      }
      expect(sumOfDistancesInTree(n, edges)).toEqual(bfsSumOfDistancesOracle(n, edges));
    }
    expect(sumOfDistancesInTree(1, [])).toEqual([0]);
  });

  it('differential oracle: heldKarpTsp cocok dengan brute-force permutasi', () => {
    const rng = createRng(9920);
    for (const n of [4, 5, 6]) {
      const cost: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          if (i !== j) {
            cost[i]![j] = 1 + Math.floor(rng() * 40);
          }
        }
      }
      expect(heldKarpTsp(cost)).toBe(bruteForceTspOracle(cost));
    }
  });

  it('differential oracle: countNumbersWithDigitSum cocok dengan loop brute-force', () => {
    const limits = [0, 9, 99, 345, 2500];
    for (const limit of limits) {
      for (const target of [0, 1, 5, 12, 28, 99]) {
        let oracle = 0;
        for (let x = 0; x <= limit; x++) {
          let sum = 0;
          let cur = x;
          while (cur > 0) {
            sum += cur % 10;
            cur = Math.floor(cur / 10);
          }
          if (sum === target) {
            oracle++;
          }
        }
        expect(countNumbersWithDigitSum(limit, target)).toBe(oracle);
      }
    }
  });
});
