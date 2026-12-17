import { describe, expect, it } from 'vitest';
import { floydWarshall, johnsonAllPairs, type DirectedEdge } from '../src/allPairs.js';

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x1_0000_0000;
  };
}

describe('M29 All-Pairs Shortest Paths', () => {
  it('differential oracle: Floyd-Warshall dan Johnson menghasilkan matriks jarak identik', () => {
    const rng = createRng(202629);
    for (let tc = 0; tc < 25; tc++) {
      const n = 3 + Math.floor(rng() * 15);
      const phi = Array.from({ length: n }, () => Math.floor(rng() * 31) - 15);
      const m = n + Math.floor(rng() * n * 2);
      const edges: DirectedEdge[] = [];
      for (let i = 0; i < m; i++) {
        const u = Math.floor(rng() * n);
        const v = Math.floor(rng() * n);
        const weight = Math.floor(rng() * 30) + phi[v]! - phi[u]!;
        edges.push({ u, v, weight });
      }

      const fw = floydWarshall(n, edges);
      const johnson = johnsonAllPairs(n, edges);
      expect(fw.hasNegativeCycle).toBe(false);
      expect(johnson.hasNegativeCycle).toBe(false);
      expect(Array.from(johnson.distances)).toEqual(Array.from(fw.distances));
    }
  });

  it('merekonstruksi jalur terpendek dan mendeteksi siklus negatif', () => {
    const fw = floydWarshall(4, [
      { u: 0, v: 1, weight: 3 },
      { u: 1, v: 2, weight: -2 },
      { u: 2, v: 3, weight: 4 },
      { u: 0, v: 3, weight: 10 },
    ]);
    expect(fw.hasNegativeCycle).toBe(false);
    expect(fw.distances[0 * 4 + 3]).toBe(5);
    expect(fw.reconstructPath(0, 3)).toEqual([0, 1, 2, 3]);
    expect(fw.reconstructPath(3, 0)).toEqual([]);

    const cyclic: DirectedEdge[] = [
      { u: 0, v: 1, weight: 2 },
      { u: 1, v: 2, weight: -4 },
      { u: 2, v: 0, weight: 1 },
    ];
    expect(floydWarshall(3, cyclic).hasNegativeCycle).toBe(true);
    expect(johnsonAllPairs(3, cyclic).hasNegativeCycle).toBe(true);
  });
});
