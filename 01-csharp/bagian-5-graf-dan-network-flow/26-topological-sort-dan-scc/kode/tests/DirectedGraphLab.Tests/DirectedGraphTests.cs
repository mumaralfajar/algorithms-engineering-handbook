using DirectedGraphLab;
using Xunit;

namespace DirectedGraphLab.Tests;

public sealed class DirectedGraphTests
{
    [Fact]
    public void KahnTopologicalSort_ValidatesDagOrderAndRejectsCycles()
    {
        var dag = new (int, int)[] { (0, 1), (0, 2), (1, 3), (2, 3), (3, 4) };
        int[]? order = DirectedGraphAlgorithms.KahnTopologicalSort(5, dag);
        Assert.NotNull(order);
        Assert.Equal(5, order!.Length);

        var pos = new int[5];
        for (int i = 0; i < order.Length; i++) pos[order[i]] = i;
        foreach (var (u, v) in dag)
        {
            Assert.True(pos[u] < pos[v]);
        }

        var cyclic = new (int, int)[] { (0, 1), (1, 2), (2, 0) };
        Assert.Null(DirectedGraphAlgorithms.KahnTopologicalSort(3, cyclic));
    }

    [Fact]
    public void DifferentialOracle_TarjanMatchesKosarajuAcrossRandomGraphs()
    {
        var rng = new Random(202626);
        for (int tc = 0; tc < 30; tc++)
        {
            int n = rng.Next(2, 22);
            int m = rng.Next(0, n * 3);
            var edges = new List<(int, int)>(m);
            for (int i = 0; i < m; i++)
            {
                edges.Add((rng.Next(n), rng.Next(n)));
            }

            static string[] Normalize(List<List<int>> sccs)
            {
                return sccs
                    .Select(c => { c.Sort(); return string.Join(",", c); })
                    .OrderBy(s => s, StringComparer.Ordinal)
                    .ToArray();
            }

            var tarjan = Normalize(DirectedGraphAlgorithms.TarjanScc(n, edges));
            var kosaraju = Normalize(DirectedGraphAlgorithms.KosarajuScc(n, edges));
            Assert.Equal(kosaraju, tarjan);
        }
    }

    [Fact]
    public void DifferentialOracle_BridgesAndArticulationPointsMatchNaiveRemoval()
    {
        var rng = new Random(7726);
        for (int tc = 0; tc < 20; tc++)
        {
            int n = rng.Next(3, 15);
            int m = rng.Next(n - 1, n * 2);
            var edges = new List<(int, int)>(m);
            for (int i = 0; i < m; i++)
            {
                int u = rng.Next(n);
                int v = rng.Next(n);
                if (u != v) edges.Add((u, v));
            }

            int baseComponents = CountComponents(n, edges, skipVertex: -1, skipEdgeIdx: -1);
            var expectedBridges = new List<UndirectedEdge>();
            for (int eIdx = 0; eIdx < edges.Count; eIdx++)
            {
                if (CountComponents(n, edges, skipVertex: -1, skipEdgeIdx: eIdx) > baseComponents)
                {
                    var (u, v) = edges[eIdx];
                    expectedBridges.Add(u < v ? new UndirectedEdge(u, v) : new UndirectedEdge(v, u));
                }
            }
            expectedBridges.Sort((a, b) => a.U != b.U ? a.U.CompareTo(b.U) : a.V.CompareTo(b.V));

            var expectedArticulation = new List<int>();
            for (int v = 0; v < n; v++)
            {
                if (CountComponents(n, edges, skipVertex: v, skipEdgeIdx: -1) > baseComponents)
                    expectedArticulation.Add(v);
            }

            var res = DirectedGraphAlgorithms.FindBridgesAndArticulationPoints(n, edges);
            Assert.Equal(expectedBridges, res.Bridges);
            Assert.Equal(expectedArticulation, res.ArticulationPoints);
        }
    }

    private static int CountComponents(
        int n,
        IReadOnlyList<(int U, int V)> edges,
        int skipVertex,
        int skipEdgeIdx)
    {
        var adj = new List<int>[n];
        for (int i = 0; i < n; i++) adj[i] = [];
        for (int i = 0; i < edges.Count; i++)
        {
            if (i == skipEdgeIdx) continue;
            var (u, v) = edges[i];
            if (u == skipVertex || v == skipVertex) continue;
            adj[u].Add(v);
            adj[v].Add(u);
        }

        var visited = new bool[n];
        int comps = 0;
        var q = new Queue<int>();
        for (int i = 0; i < n; i++)
        {
            if (i == skipVertex || visited[i]) continue;
            comps++;
            visited[i] = true;
            q.Enqueue(i);
            while (q.Count > 0)
            {
                int u = q.Dequeue();
                foreach (int v in adj[u])
                {
                    if (!visited[v])
                    {
                        visited[v] = true;
                        q.Enqueue(v);
                    }
                }
            }
        }
        return comps;
    }
}
