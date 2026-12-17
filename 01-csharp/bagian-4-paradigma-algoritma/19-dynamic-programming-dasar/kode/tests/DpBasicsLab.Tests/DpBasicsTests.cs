using Xunit;
using DpBasicsLab;

namespace DpBasicsLab.Tests;

public sealed class DpBasicsTests
{
    [Fact]
    public void LcsAndEditDistance_ReturnValidOptimalResults()
    {
        string lcs = DpBasics.LcsWithReconstruction("ABCBDAB", "BDCABA");
        Assert.Equal(4, lcs.Length);
        Assert.True(IsSubsequence(lcs, "ABCBDAB"));
        Assert.True(IsSubsequence(lcs, "BDCABA"));

        Assert.Equal(3, DpBasics.EditDistance("kitten", "sitting"));
        Assert.Equal(0, DpBasics.EditDistance("", ""));
    }

    [Fact]
    public void Knapsack01_MemoizedAndTabulation_MatchBruteForceOracle()
    {
        var rng = new Random(202619);
        for (int trial = 0; trial < 30; trial++)
        {
            int n = rng.Next(1, 13);
            var weights = Enumerable.Range(0, n).Select(_ => rng.Next(1, 15)).ToArray();
            var values = Enumerable.Range(0, n).Select(_ => rng.Next(1, 50)).ToArray();
            int cap = rng.Next(5, 45);

            int brute = 0;
            for (int mask = 0; mask < (1 << n); mask++)
            {
                int w = 0, v = 0;
                for (int i = 0; i < n; i++)
                {
                    if ((mask & (1 << i)) != 0)
                    {
                        w += weights[i];
                        v += values[i];
                    }
                }
                if (w <= cap && v > brute) brute = v;
            }

            var (tabVal, chosen) = DpBasics.Knapsack01WithItems(weights, values, cap);
            int memoVal = DpBasics.Knapsack01Memoized(weights, values, cap);
            Assert.Equal(brute, tabVal);
            Assert.Equal(brute, memoVal);
            Assert.Equal(tabVal, chosen.Sum(i => values[i]));
            Assert.True(chosen.Sum(i => weights[i]) <= cap);
        }
    }

    private static bool IsSubsequence(string sub, string text)
    {
        int j = 0;
        foreach (char c in text)
        {
            if (j < sub.Length && sub[j] == c) j++;
        }
        return j == sub.Length;
    }
}
