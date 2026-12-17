using MstDsuLab;
using Xunit;

namespace MstDsuLab.Tests;

public sealed class MstDsuTests
{
    [Fact]
    public void DisjointSetUnion_TracksComponentsAndInvariants()
    {
        var dsu = new DisjointSetUnion(5);
        Assert.Equal(5, dsu.ComponentCount);
        Assert.True(dsu.Union(0, 1));
        Assert.True(dsu.Union(2, 3));
        Assert.False(dsu.Union(0, 1));
        Assert.Equal(3, dsu.ComponentCount);
        Assert.True(dsu.Union(1, 3));
        Assert.Equal(2, dsu.ComponentCount);
        Assert.Equal(dsu.Find(0), dsu.Find(2));
        dsu.AssertInvariants();
    }

    [Fact]
    public void DifferentialOracle_KruskalAndPrimProduceIdenticalTotalWeight()
    {
        var rng = new Random(202627);
        for (int tc = 0; tc < 30; tc++)
        {
            int n = rng.Next(2, 25);
            var edges = new List<WeightedEdge>();
            // Pastikan graf terhubung dengan spanning chain acak
            for (int i = 1; i < n; i++)
            {
                int p = rng.Next(i);
                edges.Add(new WeightedEdge(p, i, rng.Next(-20, 100)));
            }
            int extra = rng.Next(0, n * 2);
            for (int i = 0; i < extra; i++)
            {
                int u = rng.Next(n);
                int v = rng.Next(n);
                if (u != v) edges.Add(new WeightedEdge(u, v, rng.Next(-20, 100)));
            }

            var kruskal = MstDsuAlgorithms.KruskalMst(n, edges);
            var prim = MstDsuAlgorithms.PrimMst(n, edges);

            Assert.True(kruskal.IsConnected);
            Assert.True(prim.IsConnected);
            Assert.Equal(n - 1, kruskal.Edges.Count);
            Assert.Equal(n - 1, prim.Edges.Count);
            Assert.Equal(kruskal.TotalWeight, prim.TotalWeight);
        }
    }

    [Fact]
    public void DisconnectedGraph_ReportsIsConnectedFalse()
    {
        var edges = new WeightedEdge[] { new(0, 1, 5), new(2, 3, 7) };
        var k = MstDsuAlgorithms.KruskalMst(4, edges);
        var p = MstDsuAlgorithms.PrimMst(4, edges);
        Assert.False(k.IsConnected);
        Assert.False(p.IsConnected);
    }
}
