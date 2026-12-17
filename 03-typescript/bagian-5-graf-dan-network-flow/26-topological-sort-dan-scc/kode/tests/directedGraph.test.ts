import { describe, expect, it } from 'vitest';
import {
  findBridgesAndArticulationPoints,
  kahnTopologicalSort,
  kosarajuScc,
  tarjanScc,
} from '../src/directedGraph.js';

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x1_0000_0000;
  };
}

function normalizeSccs(sccs: number[][]): string[] {
  return sccs
    .map((c) => [...c].sort((a, b) => a - b).join(','))
    .sort();
}

function countComponents(
  n: number,
  edges: readonly [number, number][],
  skipVertex: number,
  skipEdgeIdx: number
): number {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (let i = 0; i < edges.length; i++) {
    if (i === skipEdgeIdx) continue;
    const [u, v] = edges[i]!;
    if (u === skipVertex || v === skipVertex) continue;
    adj[u]!.push(v);
    adj[v]!.push(u);
  }
  const visited = new Uint8Array(n);
  let comps = 0;
  for (let i = 0; i < n; i++) {
    if (i === skipVertex || visited[i] === 1) continue;
    comps++;
    visited[i] = 1;
    const q = [i];
    let head = 0;
    while (head < q.length) {
      const u = q[head++]!;
      for (const v of adj[u]!) {
        if (visited[v] === 0) {
          visited[v] = 1;
          q.push(v);
        }
      }
    }
  }
  return comps;
}

describe('M26 Topological Sort, SCC & Articulation Points', () => {
  it('kahnTopologicalSort memvalidasi DAG dan menolak siklus', () => {
    const dag: [number, number][] = [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
      [3, 4],
    ];
    const order = kahnTopologicalSort(5, dag);
    expect(order).not.toBeNull();
    const pos = new Int32Array(5);
    order!.forEach((v, idx) => {
      pos[v] = idx;
    });
    for (const [u, v] of dag) {
      expect(pos[u]!).toBeLessThan(pos[v]!);
    }

    expect(
      kahnTopologicalSort(3, [
        [0, 1],
        [1, 2],
        [2, 0],
      ])
    ).toBeNull();
  });

  it('differential oracle: Tarjan SCC cocok dengan Kosaraju SCC pada 30 graf acak', () => {
    const rng = createRng(202626);
    for (let tc = 0; tc < 30; tc++) {
      const n = 2 + Math.floor(rng() * 20);
      const m = Math.floor(rng() * n * 3);
      const edges: [number, number][] = [];
      for (let i = 0; i < m; i++) {
        edges.push([Math.floor(rng() * n), Math.floor(rng() * n)]);
      }
      expect(normalizeSccs(tarjanScc(n, edges))).toEqual(
        normalizeSccs(kosarajuScc(n, edges))
      );
    }
  });

  it('differential oracle: bridges dan articulation points cocok dengan penghapusan naif', () => {
    const rng = createRng(7726);
    for (let tc = 0; tc < 20; tc++) {
      const n = 3 + Math.floor(rng() * 12);
      const m = n - 1 + Math.floor(rng() * (n + 2));
      const edges: [number, number][] = [];
      for (let i = 0; i < m; i++) {
        const u = Math.floor(rng() * n);
        const v = Math.floor(rng() * n);
        if (u !== v) edges.push([u, v]);
      }

      const base = countComponents(n, edges, -1, -1);
      const expectedBridges: [number, number][] = [];
      for (let eIdx = 0; eIdx < edges.length; eIdx++) {
        if (countComponents(n, edges, -1, eIdx) > base) {
          const [u, v] = edges[eIdx]!;
          expectedBridges.push(u < v ? [u, v] : [v, u]);
        }
      }
      expectedBridges.sort((a, b) => (a[0] !== b[0] ? a[0] - b[0] : a[1] - b[1]));

      const expectedArt: number[] = [];
      for (let v = 0; v < n; v++) {
        if (countComponents(n, edges, v, -1) > base) expectedArt.push(v);
      }

      const res = findBridgesAndArticulationPoints(n, edges);
      expect(res.bridges).toEqual(expectedBridges);
      expect(res.articulationPoints).toEqual(expectedArt);
    }
  });
});
