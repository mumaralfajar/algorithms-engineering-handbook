import { describe, expect, it } from 'vitest';
import {
  DisjointSetUnion,
  kruskalMst,
  primMst,
  type WeightedEdge,
} from '../src/mstDsu.js';

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x1_0000_0000;
  };
}

describe('M27 Disjoint Set Union & Minimum Spanning Tree', () => {
  it('DisjointSetUnion melacak komponen dan invariant dengan tepat', () => {
    const dsu = new DisjointSetUnion(5);
    expect(dsu.componentCount).toBe(5);
    expect(dsu.union(0, 1)).toBe(true);
    expect(dsu.union(2, 3)).toBe(true);
    expect(dsu.union(0, 1)).toBe(false);
    expect(dsu.componentCount).toBe(3);
    expect(dsu.union(1, 3)).toBe(true);
    expect(dsu.componentCount).toBe(2);
    expect(dsu.find(0)).toBe(dsu.find(2));
    dsu.assertInvariants();
  });

  it('differential oracle: Kruskal dan Prim menghasilkan totalWeight identik pada 30 graf acak', () => {
    const rng = createRng(202627);
    for (let tc = 0; tc < 30; tc++) {
      const n = 2 + Math.floor(rng() * 24);
      const edges: WeightedEdge[] = [];
      for (let i = 1; i < n; i++) {
        edges.push({
          u: Math.floor(rng() * i),
          v: i,
          weight: -20 + Math.floor(rng() * 120),
        });
      }
      const extra = Math.floor(rng() * n * 2);
      for (let i = 0; i < extra; i++) {
        const u = Math.floor(rng() * n);
        const v = Math.floor(rng() * n);
        if (u !== v) {
          edges.push({ u, v, weight: -20 + Math.floor(rng() * 120) });
        }
      }

      const k = kruskalMst(n, edges);
      const p = primMst(n, edges);
      expect(k.connected).toBe(true);
      expect(p.connected).toBe(true);
      expect(k.edges.length).toBe(n - 1);
      expect(p.edges.length).toBe(n - 1);
      expect(k.totalWeight).toBe(p.totalWeight);
    }
  });

  it('graf tidak terhubung melaporkan connected = false', () => {
    const edges: WeightedEdge[] = [
      { u: 0, v: 1, weight: 5 },
      { u: 2, v: 3, weight: 7 },
    ];
    expect(kruskalMst(4, edges).connected).toBe(false);
    expect(primMst(4, edges).connected).toBe(false);
  });
});
