using NetworkFlowLab;
using Xunit;

namespace NetworkFlowLab.Tests;

public sealed class NetworkFlowTests
{
    [Fact]
    public void DifferentialOracle_EdmondsKarpMatchesDinicAndMinCutTheorem()
    {
        var rng = new Random(202630);
        for (int tc = 0; tc < 30; tc++)
        {
            int n = rng.Next(4, 18);
            int m = rng.Next(n, n * 3);
            int source = 0;
            int sink = n - 1;

            var ek = new EdmondsKarpSolver(n);
            var dinic = new DinicSolver(n);

            for (int i = 0; i < m; i++)
            {
                int u = rng.Next(n);
                int v = rng.Next(n);
                if (u == v) continue;
                long cap = rng.Next(1, 50);
                ek.AddEdge(u, v, cap);
                dinic.AddEdge(u, v, cap);
            }

            long flowEk = ek.MaxFlow(source, sink);
            long flowDinic = dinic.MaxFlow(source, sink);
            var minCut = dinic.ExtractMinCut(source);

            Assert.Equal(flowEk, flowDinic);
            Assert.Equal(flowDinic, minCut.CutCapacity);
            Assert.Contains(source, minCut.SourceSide);
            Assert.DoesNotContain(sink, minCut.SourceSide);
        }
    }

    [Fact]
    public void MaxBipartiteMatching_HandlesPerfectHallAndEmptyCases()
    {
        // Perfect matching 3x3
        var perfect = new (int, int)[] { (0, 0), (0, 1), (1, 1), (1, 2), (2, 0), (2, 2) };
        Assert.Equal(3, NetworkFlowAlgorithms.MaxBipartiteMatching(3, 3, perfect));

        // Pelanggaran syarat Hall: simpul kiri 0 dan 1 hanya terhubung ke kanan 0
        var hallViolation = new (int, int)[] { (0, 0), (1, 0), (2, 1) };
        Assert.Equal(2, NetworkFlowAlgorithms.MaxBipartiteMatching(3, 3, hallViolation));

        Assert.Equal(0, NetworkFlowAlgorithms.MaxBipartiteMatching(3, 3, []));
    }
}
