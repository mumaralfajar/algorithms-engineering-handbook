using GraphTraversalLab;
using Xunit;

namespace GraphTraversalLab.Tests;

public sealed class GraphTraversalTests
{
    [Fact]
    public void CsrNeighbors_MatchAdjacencyListOracle()
    {
        var edges = new (int, int)[] { (0, 2), (0, 1), (1, 3), (2, 3), (3, 0) };
        var graph = CsrGraph.BuildDirected(4, edges);

        Assert.Equal([2, 1], graph.Neighbors(0).ToArray());
        Assert.Equal([3], graph.Neighbors(1).ToArray());
        Assert.Equal([3], graph.Neighbors(2).ToArray());
        Assert.Equal([0], graph.Neighbors(3).ToArray());
    }

    [Fact]
    public void BfsShortestPath_ComputesExactDistancesAndHandlesUnreachable()
    {
        var edges = new (int, int)[]
        {
            (0, 1), (0, 2), (1, 3), (2, 3), (3, 4)
        };
        var graph = CsrGraph.BuildUndirected(6, edges);
        var bfs = graph.BfsShortestPath(0);

        Assert.Equal([0, 1, 1, 2, 3, -1], bfs.Distances);
        Assert.Equal([0, 1, 3, 4], bfs.ReconstructPath(4));
        Assert.Empty(bfs.ReconstructPath(5));
    }

    [Fact]
    public void ClassifyDfsEdges_DetectsAllFourEdgeKindsAndParenthesisTheorem()
    {
        // Graf berarah dengan Tree, Back, Forward, dan Cross edge
        var edges = new (int, int)[]
        {
            (0, 1), // Tree
            (1, 2), // Tree
            (2, 0), // Back (siklus)
            (0, 2), // Forward (0 sudah selesai? belum, 2 sudah Black)
            (3, 1), // Cross (3 dikunjungi setelah 0..2 Black)
        };
        var graph = CsrGraph.BuildDirected(4, edges);
        var res = graph.ClassifyDfsEdges();

        Assert.True(res.HasCycle);
        Assert.Contains(new ClassifiedEdge(0, 1, EdgeKind.Tree), res.Edges);
        Assert.Contains(new ClassifiedEdge(2, 0, EdgeKind.Back), res.Edges);
        Assert.Contains(new ClassifiedEdge(0, 2, EdgeKind.Forward), res.Edges);
        Assert.Contains(new ClassifiedEdge(3, 1, EdgeKind.Cross), res.Edges);

        // Parenthesis theorem: untuk Tree & Forward edge (u, v), [d[v], f[v]] termuat di [d[u], f[u]]
        foreach (var e in res.Edges)
        {
            if (e.Kind is EdgeKind.Tree or EdgeKind.Forward)
            {
                Assert.True(res.DiscoveryTime[e.U] < res.DiscoveryTime[e.V]);
                Assert.True(res.FinishTime[e.V] < res.FinishTime[e.U]);
            }
            else if (e.Kind == EdgeKind.Back)
            {
                Assert.True(res.DiscoveryTime[e.V] <= res.DiscoveryTime[e.U]);
                Assert.True(res.FinishTime[e.U] <= res.FinishTime[e.V]);
            }
        }
    }
}
