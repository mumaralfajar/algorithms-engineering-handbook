import { describe, expect, it } from 'vitest';
import {
  branchAndBoundKnapsack,
  countNQueens,
  solveSudoku,
} from '../src/backtracking.js';

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x1_0000_0000;
  };
}

function dpKnapsackOracle(
  weights: readonly number[],
  values: readonly number[],
  capacity: number
): number {
  const dp = new Int32Array(capacity + 1);
  for (let i = 0; i < weights.length; i++) {
    const w = weights[i]!;
    const v = values[i]!;
    for (let c = capacity; c >= w; c--) {
      const cand = dp[c - w]! + v;
      if (cand > dp[c]!) {
        dp[c] = cand;
      }
    }
  }
  return dp[capacity]!;
}

describe('M22 Backtracking & Branch-and-Bound', () => {
  it('countNQueens cocok dengan deret OEIS A000170 untuk n = 1..10', () => {
    const expected = [1, 0, 0, 2, 10, 4, 40, 92, 352, 724];
    for (let n = 1; n <= 10; n++) {
      expect(countNQueens(n)).toBe(expected[n - 1]);
    }
  });

  it('solveSudoku memecahkan puzzle sulit dan menolak papan kontradiktif', () => {
    const puzzle = [
      [8, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 3, 6, 0, 0, 0, 0, 0],
      [0, 7, 0, 0, 9, 0, 2, 0, 0],
      [0, 5, 0, 0, 0, 7, 0, 0, 0],
      [0, 0, 0, 0, 4, 5, 7, 0, 0],
      [0, 0, 0, 1, 0, 0, 0, 3, 0],
      [0, 0, 1, 0, 0, 0, 0, 6, 8],
      [0, 0, 8, 5, 0, 0, 0, 1, 0],
      [0, 9, 0, 0, 0, 0, 4, 0, 0],
    ];
    const solved = solveSudoku(puzzle);
    expect(solved).not.toBeNull();
    const grid = solved!;

    for (let i = 0; i < 9; i++) {
      const rowSet = new Set(grid[i]);
      const colSet = new Set(grid.map((r) => r[i]));
      expect(rowSet.size).toBe(9);
      expect(colSet.size).toBe(9);
      for (let d = 1; d <= 9; d++) {
        expect(rowSet.has(d)).toBe(true);
        expect(colSet.has(d)).toBe(true);
      }
    }
    for (let br = 0; br < 3; br++) {
      for (let bc = 0; bc < 3; bc++) {
        const boxSet = new Set<number>();
        for (let r = br * 3; r < br * 3 + 3; r++) {
          for (let c = bc * 3; c < bc * 3 + 3; c++) {
            boxSet.add(grid[r]![c]!);
          }
        }
        expect(boxSet.size).toBe(9);
      }
    }

    const invalid = puzzle.map((row) => [...row]);
    invalid[0]![1] = 8; // Duplikat 8 di baris 0
    expect(solveSudoku(invalid)).toBeNull();
  });

  it('differential oracle: branchAndBoundKnapsack cocok dengan DP dan memangkas state secara signifikan', () => {
    const rng = createRng(202622);
    for (let tc = 0; tc < 25; tc++) {
      const n = 4 + Math.floor(rng() * 13);
      const weights: number[] = [];
      const values: number[] = [];
      for (let i = 0; i < n; i++) {
        weights.push(1 + Math.floor(rng() * 25));
        values.push(1 + Math.floor(rng() * 60));
      }
      const capacity = 10 + Math.floor(rng() * 80);
      const res = branchAndBoundKnapsack(weights, values, capacity);
      expect(res.maxValue).toBe(dpKnapsackOracle(weights, values, capacity));
    }

    // Skala n = 22 untuk membuktikan pruning aktif jauh di bawah 2^22
    const w22 = Array.from({ length: 22 }, (_, i) => 5 + ((i * 7) % 19));
    const v22 = Array.from({ length: 22 }, (_, i) => 12 + ((i * 13) % 41));
    const cap22 = 95;
    const res22 = branchAndBoundKnapsack(w22, v22, cap22);
    expect(res22.maxValue).toBe(dpKnapsackOracle(w22, v22, cap22));
    expect(res22.exploredNodes).toBeLessThan(1 << 22);
  });
});
