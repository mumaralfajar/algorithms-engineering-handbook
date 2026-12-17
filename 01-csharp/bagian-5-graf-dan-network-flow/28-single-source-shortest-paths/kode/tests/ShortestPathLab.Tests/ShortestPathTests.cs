using ShortestPathLab;
using Xunit;

namespace ShortestPathLab.Tests;

public sealed class ShortestPathTests
{
    [Fact]
    public void DifferentialOracle_DijkstraMatchesBellmanFordOnNonNegativeGraphs()
    {
        var rng = new Random(202628);
        for (int tc = 0; tc < 30; tc++)
        {
            int n = rng.Next(3, 20);
            int m = rng.Next(n, n * 3);
            var edges = new List<DirectedWeightedEdge>(m);
            for (int i = 0; i < m; i++)
            {
                edges.Add(new DirectedWeightedEdge(rng.Next(n), rng.Next(n), rng.Next(0, 50)));
            }

            var dDist = ShortestPathAlgorithms.Dijkstra(n, edges, 0);
            var bf = ShortestPathAlgorithms.BellmanFord(n, edges, 0);
            Assert.False(bf.HasNegativeCycle);
            Assert.Equal(bf.Distances, dDist);
        }
    }

    [Fact]
    public void BellmanFord_DetectsReachableNegativeCycleAndIgnoresUnreachable()
    {
        // Siklus negatif 2 -> 3 -> 2 tidak terjangkau dari 0
        var edgesSafe = new DirectedWeightedEdge[]
        {
            new(0, 1, 4),
            new(1, 4, -2),
            new(2, 3, -5),
            new(3, 2, -5)
        };
        var safeRes = ShortestPathAlgorithms.BellmanFord(5, edgesSafe, 0);
        Assert.False(safeRes.HasNegativeCycle);
        Assert.Equal(2, safeRes.Distances[4]);

        // Siklus negatif terjangkau dari 0
        var edgesCycle = new DirectedWeightedEdge[]
        {
            new(0, 1, 1),
            new(1, 2, -2),
            new(2, 1, -2)
        };
        var cycleRes = ShortestPathAlgorithms.BellmanFord(3, edgesCycle, 0);
        Assert.True(cycleRes.HasNegativeCycle);
    }

    [Fact]
    public void DifferentialOracle_AStarGridMatchesBfsShortestDistance()
    {
        var rng = new Random(8828);
        for (int tc = 0; tc < 20; tc++)
        {
            int rows = 10;
            int cols = 10;
            var blocked = new bool[rows, cols];
            for (int r = 0; r < rows; r++)
            {
                for (int c = 0; c < cols; c++)
                {
                    if ((r, c) != (0, 0) && (r, c) != (9, 9) && rng.NextDouble() < 0.25)
                        blocked[r, c] = true;
                }
            }

            int bfsDist = BfsGridOracle(blocked, (0, 0), (9, 9));
            var aStar = ShortestPathAlgorithms.AStarGrid(blocked, (0, 0), (9, 9));

            Assert.Equal(bfsDist, aStar.Distance);
            if (bfsDist >= 0)
            {
                Assert.Equal(bfsDist + 1, aStar.Path.Count);
                Assert.Equal((0, 0), aStar.Path[0]);
                Assert.Equal((9, 9), aStar.Path[^1]);
            }
        }
    }

    private static int BfsGridOracle(bool[,] blocked, (int R, int C) start, (int R, int C) goal)
    {
        int rows = blocked.GetLength(0);
        int cols = blocked.GetLength(1);
        var dist = new int[rows, cols];
        for (int r = 0; r < rows; r++)
            for (int c = 0; c < cols; c++)
                dist[r, c] = -1;

        var q = new Queue<(int R, int C)>();
        dist[start.R, start.C] = 0;
        q.Enqueue(start);
        int[] dr = [-1, 1, 0, 0];
        int[] dc = [0, 0, -1, 1];

        while (q.Count > 0)
        {
            var (r, c) = q.Dequeue();
            if ((r, c) == goal) return dist[r, c];
            for (int k = 0; k < 4; k++)
            {
                int nr = r + dr[k];
                int nc = c + dc[k];
                if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !blocked[nr, nc] && dist[nr, nc] == -1)
                {
                    dist[nr, nc] = dist[r, c] + 1;
                    q.Enqueue((nr, nc));
                }
            }
        }
        return -1;
    }
}
