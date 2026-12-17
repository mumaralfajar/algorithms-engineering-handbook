using AllPairsLab;
using Xunit;

namespace AllPairsLab.Tests;

public sealed class AllPairsTests
{
    [Fact]
    public void DifferentialOracle_FloydWarshallMatchesJohnsonOnSparseNegativeWeightGraphs()
    {
        var rng = new Random(202629);
        for (int tc = 0; tc < 25; tc++)
        {
            int n = rng.Next(3, 18);
            // Bangun potensial acak untuk menjamin graf berbobot negatif tetap bebas siklus negatif
            var phi = new long[n];
            for (int i = 0; i < n; i++) phi[i] = rng.Next(-15, 16);

            int m = rng.Next(n, n * 3);
            var edges = new List<DirectedEdge>(m);
            for (int i = 0; i < m; i++)
            {
                int u = rng.Next(n);
                int v = rng.Next(n);
                long nonNeg = rng.Next(0, 30);
                long weight = nonNeg + phi[v] - phi[u];
                edges.Add(new DirectedEdge(u, v, weight));
            }

            var fw = AllPairsAlgorithms.FloydWarshall(n, edges);
            var johnson = AllPairsAlgorithms.JohnsonAllPairs(n, edges);

            Assert.False(fw.HasNegativeCycle);
            Assert.False(johnson.HasNegativeCycle);

            for (int u = 0; u < n; u++)
            {
                for (int v = 0; v < n; v++)
                {
                    Assert.Equal(fw.Distances[u, v], johnson.Distances[u, v]);
                }
            }
        }
    }

    [Fact]
    public void FloydWarshall_ReconstructsValidShortestPath()
    {
        var edges = new DirectedEdge[]
        {
            new(0, 1, 3),
            new(1, 2, -2),
            new(2, 3, 4),
            new(0, 3, 10)
        };
        var fw = AllPairsAlgorithms.FloydWarshall(4, edges);
        Assert.False(fw.HasNegativeCycle);
        Assert.Equal(5, fw.Distances[0, 3]);
        Assert.Equal([0, 1, 2, 3], fw.ReconstructPath(0, 3));
        Assert.Empty(fw.ReconstructPath(3, 0));
    }

    [Fact]
    public void BothAlgorithms_DetectNegativeCycle()
    {
        var edges = new DirectedEdge[]
        {
            new(0, 1, 2),
            new(1, 2, -4),
            new(2, 0, 1)
        };
        Assert.True(AllPairsAlgorithms.FloydWarshall(3, edges).HasNegativeCycle);
        Assert.True(AllPairsAlgorithms.JohnsonAllPairs(3, edges).HasNegativeCycle);
    }
}
