using Xunit;
using BacktrackingLab;

namespace BacktrackingLab.Tests;

public sealed class BacktrackingTests
{
    [Fact]
    public void CountNQueens_MatchesKnownSequenceUpTo10()
    {
        int[] expected = [1, 0, 0, 2, 10, 4, 40, 92, 352, 724];
        for (int n = 1; n <= 10; n++)
        {
            Assert.Equal(expected[n - 1], BacktrackingSolvers.CountNQueens(n));
        }
    }

    [Fact]
    public void SolveSudoku_SolvesValidPuzzle()
    {
        int[,] board =
        {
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
        Assert.True(BacktrackingSolvers.SolveSudoku(board));
        for (int i = 0; i < 9; i++)
        {
            Assert.Equal(0b11_1111_1110, Enumerable.Range(0, 9).Aggregate(0, (m, j) => m | (1 << board[i, j])));
            Assert.Equal(0b11_1111_1110, Enumerable.Range(0, 9).Aggregate(0, (m, j) => m | (1 << board[j, i])));
        }
    }

    [Fact]
    public void BranchAndBoundKnapsack_MatchesDpOracleWithSignificantPruning()
    {
        var rng = new Random(202622);
        int n = 22;
        var w = Enumerable.Range(0, n).Select(_ => rng.Next(5, 40)).ToArray();
        var v = Enumerable.Range(0, n).Select(_ => rng.Next(10, 120)).ToArray();
        int cap = 180;

        var dp = new int[cap + 1];
        for (int i = 0; i < n; i++)
            for (int c = cap; c >= w[i]; c--)
                dp[c] = Math.Max(dp[c], dp[c - w[i]] + v[i]);

        var (bestVal, visited) = BacktrackingSolvers.BranchAndBoundKnapsack(w, v, cap);
        Assert.Equal(dp[cap], bestVal);
        Assert.True(visited < (1L << n));
    }
}
