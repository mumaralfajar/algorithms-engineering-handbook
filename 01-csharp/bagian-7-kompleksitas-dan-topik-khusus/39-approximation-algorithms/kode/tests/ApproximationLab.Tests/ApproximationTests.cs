using ApproximationLab;
using Xunit;

namespace ApproximationLab.Tests;

public sealed class ApproximationTests
{
    [Fact]
    public void VertexCover2Approx_CoversAllEdgesWithinFactor2OfOpt()
    {
        var rng = new Random(202639);
        for (int tc = 0; tc < 20; tc++)
        {
            int n = rng.Next(4, 12);
            int m = rng.Next(n, n * 2);
            var edges = new List<(int U, int V)>(m);
            for (int i = 0; i < m; i++)
            {
                int u = rng.Next(n);
                int v = rng.Next(n);
                if (u != v) edges.Add((u, v));
            }

            var approx = ApproximationAlgorithms.VertexCover2Approx(n, edges);
            foreach (var (u, v) in edges)
            {
                Assert.True(approx.Contains(u) || approx.Contains(v));
            }

            int opt = n;
            for (int mask = 0; mask < (1 << n); mask++)
            {
                int cnt = int.PopCount(mask);
                if (cnt >= opt) continue;
                bool ok = true;
                foreach (var (u, v) in edges)
                {
                    if ((mask & (1 << u)) == 0 && (mask & (1 << v)) == 0)
                    {
                        ok = false;
                        break;
                    }
                }
                if (ok) opt = cnt;
            }
            Assert.True(approx.Count <= 2 * opt);
        }
    }

    [Fact]
    public void MetricTsp2Approx_WithinFactor2OfExactTsp()
    {
        var rng = new Random(7739);
        int n = 8;
        var xs = new double[n];
        var ys = new double[n];
        for (int i = 0; i < n; i++)
        {
            xs[i] = rng.NextDouble() * 100.0;
            ys[i] = rng.NextDouble() * 100.0;
        }
        var dist = new double[n, n];
        for (int i = 0; i < n; i++)
        {
            for (int j = 0; j < n; j++)
            {
                double dx = xs[i] - xs[j];
                double dy = ys[i] - ys[j];
                dist[i, j] = Math.Sqrt(dx * dx + dy * dy);
            }
        }

        var approx = ApproximationAlgorithms.MetricTsp2Approx(dist);
        Assert.Equal(n + 1, approx.Tour.Count);
        Assert.Equal(0, approx.Tour[0]);
        Assert.Equal(0, approx.Tour[^1]);

        // Held-Karp exact
        var dp = new double[1 << n, n];
        for (int m = 0; m < (1 << n); m++)
            for (int u = 0; u < n; u++)
                dp[m, u] = double.PositiveInfinity;
        dp[1, 0] = 0;
        for (int m = 1; m < (1 << n); m += 2)
        {
            for (int u = 0; u < n; u++)
            {
                if ((m & (1 << u)) == 0 || double.IsInfinity(dp[m, u])) continue;
                for (int v = 0; v < n; v++)
                {
                    if ((m & (1 << v)) != 0) continue;
                    double cand = dp[m, u] + dist[u, v];
                    if (cand < dp[m | (1 << v), v]) dp[m | (1 << v), v] = cand;
                }
            }
        }
        double opt = double.PositiveInfinity;
        for (int u = 1; u < n; u++)
            opt = Math.Min(opt, dp[(1 << n) - 1, u] + dist[u, 0]);

        Assert.True(approx.TotalCost <= 2.0 * opt + 1e-9);
    }

    [Fact]
    public void KnapsackFptas_SatisfiesOneMinusEpsilonGuarantee()
    {
        var rng = new Random(5539);
        const double epsilon = 0.2;
        for (int tc = 0; tc < 15; tc++)
        {
            int n = 10;
            var w = new int[n];
            var v = new int[n];
            for (int i = 0; i < n; i++)
            {
                w[i] = rng.Next(1, 25);
                v[i] = rng.Next(10, 200);
            }
            int cap = 60;

            int exact = 0;
            for (int mask = 0; mask < (1 << n); mask++)
            {
                int sw = 0, sv = 0;
                for (int i = 0; i < n; i++)
                {
                    if ((mask & (1 << i)) != 0) { sw += w[i]; sv += v[i]; }
                }
                if (sw <= cap && sv > exact) exact = sv;
            }

            var res = ApproximationAlgorithms.KnapsackFptas(w, v, cap, epsilon);
            Assert.True(res.ApproxValue >= (1.0 - epsilon) * exact - 1e-9);
        }
    }
}
