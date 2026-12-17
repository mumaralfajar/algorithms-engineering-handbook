using Xunit;
using DpOptimizationLab;

namespace DpOptimizationLab.Tests;

public sealed class DpOptimizationTests
{
    [Fact]
    public void MeetInTheMiddle_MatchesBruteForceAndScalesTo32()
    {
        var rng = new Random(202624);
        var small = Enumerable.Range(0, 16).Select(_ => (long)rng.Next(1, 500)).ToArray();
        long limit = 2100;
        long brute = 0;
        for (int mask = 0; mask < (1 << small.Length); mask++)
        {
            long s = 0;
            for (int i = 0; i < small.Length; i++)
                if ((mask & (1 << i)) != 0) s += small[i];
            if (s <= limit && s > brute) brute = s;
        }
        Assert.Equal(brute, DpOptimizations.MeetInTheMiddleMaxSubsetSum(small, limit));

        var large = Enumerable.Range(0, 32).Select(i => (long)(i * 100 + 7)).ToArray();
        long ans = DpOptimizations.MeetInTheMiddleMaxSubsetSum(large, 10_000);
        Assert.True(ans <= 10_000 && ans > 9_000);
    }

    [Fact]
    public void MonotonicConvexHullTrick_MatchesLinearEnvelopeOracle()
    {
        var rng = new Random(2026244);
        var cht = new DpOptimizationLab.DpOptimizations.MonotonicConvexHullTrick();
        var lines = new List<(long M, long B)>();

        long curM = 1000;
        for (int i = 0; i < 60; i++)
        {
            curM -= rng.Next(1, 25); // strictly decreasing slope
            long b = rng.Next(-5000, 5000);
            cht.AddLine(curM, b);
            lines.Add((curM, b));
        }

        long x = -100;
        for (int q = 0; q < 100; q++)
        {
            x += rng.Next(1, 15); // increasing query x
            long expected = lines.Min(l => l.M * x + l.B);
            Assert.Equal(expected, cht.QueryMin(x));
        }
    }

    [Fact]
    public void DivideAndConquerDp_MatchesNaiveQuadraticDpOracle()
    {
        var rng = new Random(2026245);
        long[] nums = Enumerable.Range(0, 30).Select(_ => (long)rng.Next(1, 20)).ToArray();
        int n = nums.Length;
        int k = 5;

        var prefix = new long[n + 1];
        for (int i = 0; i < n; i++) prefix[i + 1] = prefix[i] + nums[i];

        var naive = new long[k + 1, n + 1];
        for (int l = 0; l <= k; l++)
            for (int i = 0; i <= n; i++)
                naive[l, i] = long.MaxValue / 4;
        naive[0, 0] = 0;

        for (int l = 1; l <= k; l++)
            for (int i = 1; i <= n; i++)
                for (int p = 0; p < i; p++)
                {
                    long s = prefix[i] - prefix[p];
                    naive[l, i] = Math.Min(naive[l, i], naive[l - 1, p] + s * s);
                }

        Assert.Equal(naive[k, n], DpOptimizations.PartitionArrayMinSquaredSum(nums, k));
    }
}
