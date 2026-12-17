import { describe, expect, it } from 'vitest';
import {
  aStarGrid,
  bellmanFord,
  dijkstra,
  type DirectedWeightedEdge,
} from '../src/shortestPaths.js';

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x1_0000_0000;
  };
}

function bfsGridOracle(
  blocked: readonly (readonly boolean[])[],
  start: [number, number],
  goal: [number, number]
): number {
  const rows = blocked.length;
  const cols = blocked[0]!.length;
  const dist = Array.from({ length: rows }, () => new Int32Array(cols).fill(-1));
  dist[start[0]]![start[1]] = 0;
  const q: [number, number][] = [start];
  let head = 0;
  const dr = [-1, 1, 0, 0];
  const dc = [0, 0, -1, 1];
  while (head < q.length) {
    const [r, c] = q[head++]!;
    if (r === goal[0] && c === goal[1]) return dist[r]![c]!;
    for (let k = 0; k < 4; k++) {
      const nr = r + dr[k]!;
      const nc = c + dc[k]!;
      if (
        nr >= 0 &&
        nr < rows &&
        nc >= 0 &&
        nc < cols &&
        !blocked[nr]![nc] &&
        dist[nr]![nc] === -1
      ) {
        dist[nr]![nc] = dist[r]![c]! + 1;
        q.push([nr, nc]);
      }
    }
  }
  return -1;
}

describe('M28 Single-Source Shortest Paths', () => {
  it('differential oracle: Dijkstra cocok dengan Bellman-Ford pada graf non-negatif', () => {
    const rng = createRng(202628);
    for (let tc = 0; tc < 30; tc++) {
      const n = 3 + Math.floor(rng() * 18);
      const m = n + Math.floor(rng() * n * 2);
      const edges: DirectedWeightedEdge[] = [];
      for (let i = 0; i < m; i++) {
        edges.push({
          u: Math.floor(rng() * n),
          v: Math.floor(rng() * n),
          weight: Math.floor(rng() * 50),
        });
      }
      const d = dijkstra(n, edges, 0);
      const bf = bellmanFord(n, edges, 0);
      expect(bf.hasNegativeCycle).toBe(false);
      expect(Array.from(d)).toEqual(Array.from(bf.distances));
    }
  });

  it('Bellman-Ford mendeteksi siklus negatif terjangkau dan mengabaikan yang tak terjangkau', () => {
    const safe = bellmanFord(
      5,
      [
        { u: 0, v: 1, weight: 4 },
        { u: 1, v: 4, weight: -2 },
        { u: 2, v: 3, weight: -5 },
        { u: 3, v: 2, weight: -5 },
      ],
      0
    );
    expect(safe.hasNegativeCycle).toBe(false);
    expect(safe.distances[4]).toBe(2);

    const cyclic = bellmanFord(
      3,
      [
        { u: 0, v: 1, weight: 1 },
        { u: 1, v: 2, weight: -2 },
        { u: 2, v: 1, weight: -2 },
      ],
      0
    );
    expect(cyclic.hasNegativeCycle).toBe(true);
  });

  it('differential oracle: A* Grid cocok dengan BFS pada 20 grid acak', () => {
    const rng = createRng(8828);
    for (let tc = 0; tc < 20; tc++) {
      const blocked = Array.from({ length: 10 }, (_, r) =>
        Array.from(
          { length: 10 },
          (_, c) => !(r === 0 && c === 0) && !(r === 9 && c === 9) && rng() < 0.25
        )
      );
      const bfsDist = bfsGridOracle(blocked, [0, 0], [9, 9]);
      const astar = aStarGrid(blocked, [0, 0], [9, 9]);
      expect(astar.distance).toBe(bfsDist);
      if (bfsDist >= 0) {
        expect(astar.path.length).toBe(bfsDist + 1);
        expect(astar.path[0]).toEqual([0, 0]);
        expect(astar.path[astar.path.length - 1]).toEqual([9, 9]);
      }
    }
  });
});
