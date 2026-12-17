using Xunit;
using AdvancedDpLab;

namespace AdvancedDpLab.Tests;

public sealed class AdvancedDpTests
{
    [Fact]
    public void MatrixChainOrder_ClrsExample_Returns15125()
    {
        Assert.Equal(15125, AdvancedDp.MatrixChainOrder([30, 35, 15, 5, 10, 20, 25]));
    }

    [Fact]
    public void SumOfDistancesInTree_MatchesBfsOracle()
    {
        int n = 7;
        (int, int)[] edges = [(0, 1), (0, 2), (2, 3), (2, 4), (2, 5), (4, 6)];
        long[] actual = AdvancedDp.SumOfDistancesInTree(n, edges);

        var adj = new List<int>[n];
        for (int i = 0; i < n; i++) adj[i] = [];
        foreach (var (u, v) in edges) { adj[u].Add(v); adj[v].Add(u); }

        for (int src = 0; src < n; src++)
        {
            var dist = new int[n];
            Array.Fill(dist, -1);
            var q = new Queue<int>();
            dist[src] = 0;
            q.Enqueue(src);
            while (q.Count > 0)
            {
                int u = q.Dequeue();
                foreach (int v in adj[u])
                {
                    if (dist[v] == -1) { dist[v] = dist[u] + 1; q.Enqueue(v); }
                }
            }
            Assert.Equal(dist.Sum(), actual[src]);
        }
    }

    [Fact]
    public void HeldKarpTsp_MatchesPermutationBruteForce()
    {
        var rng = new Random(202620);
        int n = 7;
        var dist = new long[n, n];
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++)
                dist[i, j] = i == j ? 0 : rng.Next(5, 80);

        long expected = long.MaxValue;
        var perm = Enumerable.Range(1, n - 1).ToArray();
        void Permute(int idx)
        {
            if (idx == perm.Length)
            {
                long cost = dist[0, perm[0]];
                for (int i = 0; i + 1 < perm.Length; i++) cost += dist[perm[i], perm[i + 1]];
                cost += dist[perm[^1], 0];
                if (cost < expected) expected = cost;
                return;
            }
            for (int i = idx; i < perm.Length; i++)
            {
                (perm[idx], perm[i]) = (perm[i], perm[idx]);
                Permute(idx + 1);
                (perm[idx], perm[i]) = (perm[i], perm[idx]);
            }
        }
        Permute(0);
        Assert.Equal(expected, AdvancedDp.HeldKarpTsp(dist));
    }

    [Fact]
    public void CountNumbersWithDigitSum_MatchesBruteForce()
    {
        int upper = 5000;
        int target = 14;
        long brute = 0;
        for (int x = 0; x <= upper; x++)
        {
            int s = 0, t = x;
            while (t > 0) { s += t % 10; t /= 10; }
            if (s == target) brute++;
        }
        Assert.Equal(brute, AdvancedDp.CountNumbersWithDigitSum(upper, target));
    }
}
