import { describe, expect, it } from 'vitest';
import { CsrGraph } from '../src/csrGraph.js';

describe('M25 CSR Graph, BFS & Iterative DFS', () => {
  it('CSR neighbors cocok dengan adjacency list acuan', () => {
    const graph = CsrGraph.buildDirected(4, [
      [0, 2],
      [0, 1],
      [1, 3],
      [2, 3],
      [3, 0],
    ]);
    expect(Array.from(graph.neighbors(0))).toEqual([2, 1]);
    expect(Array.from(graph.neighbors(1))).toEqual([3]);
    expect(Array.from(graph.neighbors(2))).toEqual([3]);
    expect(Array.from(graph.neighbors(3))).toEqual([0]);
  });

  it('bfsShortestPath menghitung jarak tepat dan menangani simpul tak terjangkau', () => {
    const graph = CsrGraph.buildUndirected(6, [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
      [3, 4],
    ]);
    const bfs = graph.bfsShortestPath(0);
    expect(Array.from(bfs.distances)).toEqual([0, 1, 1, 2, 3, -1]);
    expect(bfs.reconstructPath(4)).toEqual([0, 1, 3, 4]);
    expect(bfs.reconstructPath(5)).toEqual([]);
  });

  it('classifyDfsEdges mendeteksi Tree/Back/Forward/Cross dan bebas stack overflow pada rantai n=20000', () => {
    const graph = CsrGraph.buildDirected(4, [
      [0, 1],
      [1, 2],
      [2, 0],
      [0, 2],
      [3, 1],
    ]);
    const res = graph.classifyDfsEdges();
    expect(res.hasCycle).toBe(true);
    expect(res.edges).toContainEqual({ u: 0, v: 1, kind: 'tree' });
    expect(res.edges).toContainEqual({ u: 2, v: 0, kind: 'back' });
    expect(res.edges).toContainEqual({ u: 0, v: 2, kind: 'forward' });
    expect(res.edges).toContainEqual({ u: 3, v: 1, kind: 'cross' });

    for (const e of res.edges) {
      if (e.kind === 'tree' || e.kind === 'forward') {
        expect(res.discoveryTime[e.u]!).toBeLessThan(res.discoveryTime[e.v]!);
        expect(res.finishTime[e.v]!).toBeLessThan(res.finishTime[e.u]!);
      } else if (e.kind === 'back') {
        expect(res.discoveryTime[e.v]!).toBeLessThanOrEqual(res.discoveryTime[e.u]!);
        expect(res.finishTime[e.u]!).toBeLessThanOrEqual(res.finishTime[e.v]!);
      }
    }

    // Graf rantai 20.000 simpul: DFS rekursif akan stack overflow di V8, DFS iteratif sukses
    const n = 20000;
    const chainEdges: [number, number][] = [];
    for (let i = 0; i < n - 1; i++) {
      chainEdges.push([i, i + 1]);
    }
    const chain = CsrGraph.buildDirected(n, chainEdges);
    const chainDfs = chain.classifyDfsEdges();
    expect(chainDfs.hasCycle).toBe(false);
    expect(chainDfs.discoveryTime[0]).toBe(1);
    expect(chainDfs.finishTime[0]).toBe(2 * n);
  });
});
