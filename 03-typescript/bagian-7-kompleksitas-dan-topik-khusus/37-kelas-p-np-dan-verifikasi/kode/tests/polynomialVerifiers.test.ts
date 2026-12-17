import { describe, expect, it } from 'vitest';
import {
  verifyHamiltonianCycle,
  verifySatAssignment,
  verifySubsetSum,
} from '../src/polynomialVerifiers.js';

describe('PolynomialVerifiers', () => {
  it('memverifikasi Hamiltonian Cycle secara tepat', () => {
    const adj: boolean[][] = Array.from({ length: 4 }, () => Array<boolean>(4).fill(false));
    const edges: [number, number][] = [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [0, 2],
    ];
    for (const [u, v] of edges) {
      adj[u]![v] = true;
      adj[v]![u] = true;
    }

    expect(verifyHamiltonianCycle(4, adj, [0, 1, 2, 3])).toBe(true);
    expect(verifyHamiltonianCycle(4, adj, [0, 1, 2, 1])).toBe(false);
    expect(verifyHamiltonianCycle(4, adj, [0, 2, 3, 1])).toBe(false);
    expect(verifyHamiltonianCycle(4, adj, [0, 1, 2])).toBe(false);
  });

  it('memverifikasi Subset Sum dengan bigint bebas overflow', () => {
    const nums = [3n, 7n, 1n, 8n, 5n];
    expect(verifySubsetSum(nums, 11n, [0, 3])).toBe(true);
    expect(verifySubsetSum(nums, 0n, [])).toBe(true);
    expect(verifySubsetSum(nums, 6n, [0, 0])).toBe(false);
    expect(verifySubsetSum(nums, 99n, [0, 1])).toBe(false);
    expect(verifySubsetSum(nums, 3n, [5])).toBe(false);
  });

  it('memverifikasi assignment CNF-SAT', () => {
    const cnf = [
      [1, -2],
      [2, 3],
      [-1, -3],
    ];
    expect(verifySatAssignment(3, cnf, [true, true, false])).toBe(true);
    expect(verifySatAssignment(3, cnf, [true, true, true])).toBe(false);
    expect(verifySatAssignment(3, cnf, [true, false])).toBe(false);
  });
});
