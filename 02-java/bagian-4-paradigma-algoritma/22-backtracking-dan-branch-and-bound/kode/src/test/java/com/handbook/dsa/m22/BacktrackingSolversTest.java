package com.handbook.dsa.m22;

import org.junit.jupiter.api.Test;
import java.util.Random;
import static org.junit.jupiter.api.Assertions.*;

final class BacktrackingSolversTest {
    @Test
    void nQueensAndSudokuWork() {
        int[] expected = {1, 0, 0, 2, 10, 4, 40, 92, 352, 724};
        for (int n = 1; n <= 10; n++) {
            assertEquals(expected[n - 1], BacktrackingSolvers.countNQueens(n));
        }

        int[][] board = {
                {5,3,0,0,7,0,0,0,0},
                {6,0,0,1,9,5,0,0,0},
                {0,9,8,0,0,0,0,6,0},
                {8,0,0,0,6,0,0,0,3},
                {4,0,0,8,0,3,0,0,1},
                {7,0,0,0,2,0,0,0,6},
                {0,6,0,0,0,0,2,8,0},
                {0,0,0,4,1,9,0,0,5},
                {0,0,0,0,8,0,0,7,9}
        };
        assertTrue(BacktrackingSolvers.solveSudoku(board));
        for (int r = 0; r < 9; r++) {
            int mask = 0;
            for (int c = 0; c < 9; c++) mask |= 1 << board[r][c];
            assertEquals(0b11_1111_1110, mask);
        }
    }

    @Test
    void branchAndBoundKnapsackMatchesDpOracle() {
        var rng = new Random(202622L);
        int n = 22, cap = 180;
        int[] w = new int[n], v = new int[n];
        for (int i = 0; i < n; i++) {
            w[i] = 5 + rng.nextInt(35);
            v[i] = 10 + rng.nextInt(110);
        }
        int[] dp = new int[cap + 1];
        for (int i = 0; i < n; i++)
            for (int c = cap; c >= w[i]; c--)
                dp[c] = Math.max(dp[c], dp[c - w[i]] + v[i]);

        var res = BacktrackingSolvers.branchAndBoundKnapsack(w, v, cap);
        assertEquals(dp[cap], res.bestValue());
        assertTrue(res.visitedNodes() < (1L << n));
    }
}
