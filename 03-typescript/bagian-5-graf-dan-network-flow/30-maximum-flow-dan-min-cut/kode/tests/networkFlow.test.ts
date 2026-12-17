import { describe, expect, it } from 'vitest';
import {
  DinicSolver,
  EdmondsKarpSolver,
  maxBipartiteMatching,
} from '../src/networkFlow.js';

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x1_0000_0000;
  };
}

describe('M30 Maximum Flow & Min-Cut', () => {
  it('differential oracle: Edmonds-Karp cocok dengan Dinic dan Teorema Min-Cut pada 30 jaringan', () => {
    const rng = createRng(202630);
    for (let tc = 0; tc < 30; tc++) {
      const n = 4 + Math.floor(rng() * 14);
      const m = n + Math.floor(rng() * n * 2);
      const source = 0;
      const sink = n - 1;

      const ek = new EdmondsKarpSolver(n);
      const dinic = new DinicSolver(n);

      for (let i = 0; i < m; i++) {
        const u = Math.floor(rng() * n);
        const v = Math.floor(rng() * n);
        if (u === v) continue;
        const cap = 1 + Math.floor(rng() * 50);
        ek.addEdge(u, v, cap);
        dinic.addEdge(u, v, cap);
      }

      const flowEk = ek.maxFlow(source, sink);
      const flowDinic = dinic.maxFlow(source, sink);
      const minCut = dinic.extractMinCut(source);

      expect(flowEk).toBe(flowDinic);
      expect(flowDinic).toBe(minCut.cutCapacity);
      expect(minCut.sourceSide.has(source)).toBe(true);
      expect(minCut.sourceSide.has(sink)).toBe(false);
    }
  });

  it('maxBipartiteMatching menangani perfect matching, pelanggaran Hall, dan kasus kosong', () => {
    expect(
      maxBipartiteMatching(3, 3, [
        [0, 0],
        [0, 1],
        [1, 1],
        [1, 2],
        [2, 0],
        [2, 2],
      ])
    ).toBe(3);

    expect(
      maxBipartiteMatching(3, 3, [
        [0, 0],
        [1, 0],
        [2, 1],
      ])
    ).toBe(2);

    expect(maxBipartiteMatching(3, 3, [])).toBe(0);
  });
});
