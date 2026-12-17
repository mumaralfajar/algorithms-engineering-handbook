using Xunit;
using RangeQueryLab;

namespace RangeQueryLab.Tests;

public sealed class RangeQueryTests
{
    [Fact]
    public void LazySegmentTree_FuzzOracle2000Ops_MatchesBruteForce()
    {
        var rng = new Random(202617);
        const int n = 80;
        var oracle = new long[n];
        for (int i = 0; i < n; i++) oracle[i] = rng.Next(-50, 50);

        var seg = new LazySegmentTree(oracle);

        for (int step = 0; step < 2000; step++)
        {
            int a = rng.Next(n);
            int b = rng.Next(n);
            int l = Math.Min(a, b);
            int r = Math.Max(a, b);
            int op = rng.Next(3);

            if (op == 0)
            {
                long delta = rng.Next(-20, 21);
                seg.RangeAdd(l, r, delta);
                for (int i = l; i <= r; i++) oracle[i] += delta;
            }
            else if (op == 1)
            {
                long expected = 0;
                for (int i = l; i <= r; i++) expected += oracle[i];
                Assert.Equal(expected, seg.QuerySum(l, r));
            }
            else
            {
                long expected = long.MinValue;
                for (int i = l; i <= r; i++) expected = Math.Max(expected, oracle[i]);
                Assert.Equal(expected, seg.QueryMax(l, r));
            }
        }
    }

    [Fact]
    public void FenwickTree_FuzzOracleAndBinaryLifting_MatchesBruteForce()
    {
        var rng = new Random(2026177);
        const int n = 64;
        var oracle = new long[n];
        for (int i = 0; i < n; i++) oracle[i] = rng.Next(1, 20);

        var bit = new FenwickTree(oracle);

        for (int step = 0; step < 1500; step++)
        {
            if (rng.Next(2) == 0)
            {
                int idx = rng.Next(n);
                long delta = rng.Next(0, 15);
                bit.Add(idx, delta);
                oracle[idx] += delta;
            }
            else
            {
                int a = rng.Next(n);
                int b = rng.Next(n);
                int l = Math.Min(a, b);
                int r = Math.Max(a, b);
                long expected = 0;
                for (int i = l; i <= r; i++) expected += oracle[i];
                Assert.Equal(expected, bit.RangeSum(l, r));
            }
        }

        // Verifikasi LowerBoundPrefix pada prefix non-negatif
        long total = bit.PrefixSum(n - 1);
        Assert.Equal(0, bit.LowerBoundPrefix(1));
        Assert.Equal(n, bit.LowerBoundPrefix(total + 1));
    }
}
