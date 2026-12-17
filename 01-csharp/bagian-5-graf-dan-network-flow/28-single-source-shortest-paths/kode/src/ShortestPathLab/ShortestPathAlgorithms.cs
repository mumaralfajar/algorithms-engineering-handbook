namespace ShortestPathLab;

public readonly record struct DirectedWeightedEdge(int U, int V, long Weight);

public sealed class BellmanFordResult
{
    public long[] Distances { get; }
    public bool HasNegativeCycle { get; }

    public BellmanFordResult(long[] distances, bool hasNegativeCycle)
    {
        Distances = distances;
        HasNegativeCycle = hasNegativeCycle;
    }
}

public sealed class AStarResult
{
    public int Distance { get; }
    public int ExpandedNodes { get; }
    public IReadOnlyList<(int R, int C)> Path { get; }

    public AStarResult(int distance, int expandedNodes, IReadOnlyList<(int R, int C)> path)
    {
        Distance = distance;
        ExpandedNodes = expandedNodes;
        Path = path;
    }
}

public static class ShortestPathAlgorithms
{
    public const long Unreachable = long.MaxValue / 4;

    public static long[] Dijkstra(int n, IReadOnlyList<DirectedWeightedEdge> edges, int source)
    {
        if (n <= 0) throw new ArgumentOutOfRangeException(nameof(n));
        if (source < 0 || source >= n) throw new ArgumentOutOfRangeException(nameof(source));

        var adj = new List<(int To, long Weight)>[n];
        for (int i = 0; i < n; i++) adj[i] = [];

        foreach (var e in edges)
        {
            if (e.Weight < 0)
                throw new ArgumentOutOfRangeException(nameof(edges), $"Dijkstra melarang bobot negatif: {e.Weight}");
            adj[e.U].Add((e.V, e.Weight));
        }

        var dist = new long[n];
        Array.Fill(dist, Unreachable);
        dist[source] = 0;

        var pq = new PriorityQueue<int, long>();
        pq.Enqueue(source, 0);

        while (pq.TryDequeue(out int u, out long d))
        {
            if (d > dist[u]) continue; // stale entry

            foreach (var (v, w) in adj[u])
            {
                long cand = d + w;
                if (cand < dist[v])
                {
                    dist[v] = cand;
                    pq.Enqueue(v, cand);
                }
            }
        }

        return dist;
    }

    public static BellmanFordResult BellmanFord(
        int n,
        IReadOnlyList<DirectedWeightedEdge> edges,
        int source)
    {
        if (n <= 0) throw new ArgumentOutOfRangeException(nameof(n));
        if (source < 0 || source >= n) throw new ArgumentOutOfRangeException(nameof(source));

        var dist = new long[n];
        Array.Fill(dist, Unreachable);
        dist[source] = 0;

        for (int iter = 0; iter < n - 1; iter++)
        {
            bool changed = false;
            foreach (var e in edges)
            {
                if (dist[e.U] < Unreachable && dist[e.U] + e.Weight < dist[e.V])
                {
                    dist[e.V] = dist[e.U] + e.Weight;
                    changed = true;
                }
            }
            if (!changed) break;
        }

        bool hasNegCycle = false;
        foreach (var e in edges)
        {
            if (dist[e.U] < Unreachable && dist[e.U] + e.Weight < dist[e.V])
            {
                hasNegCycle = true;
                break;
            }
        }

        return new BellmanFordResult(dist, hasNegCycle);
    }

    public static AStarResult AStarGrid(
        bool[,] blocked,
        (int R, int C) start,
        (int R, int C) goal)
    {
        int rows = blocked.GetLength(0);
        int cols = blocked.GetLength(1);
        if (blocked[start.R, start.C] || blocked[goal.R, goal.C])
            return new AStarResult(-1, 0, []);

        int total = rows * cols;
        var gScore = new int[total];
        var parent = new int[total];
        var closed = new bool[total];
        Array.Fill(gScore, int.MaxValue);
        Array.Fill(parent, -1);

        int startId = start.R * cols + start.C;
        int goalId = goal.R * cols + goal.C;
        gScore[startId] = 0;

        static int Manhattan(int r, int c, (int R, int C) target) =>
            Math.Abs(r - target.R) + Math.Abs(c - target.C);

        var pq = new PriorityQueue<int, (int F, int H)>();
        int h0 = Manhattan(start.R, start.C, goal);
        pq.Enqueue(startId, (h0, h0));

        int expanded = 0;
        ReadOnlySpan<(int Dr, int Dc)> dirs = [(-1, 0), (1, 0), (0, -1), (0, 1)];

        while (pq.Count > 0)
        {
            int cur = pq.Dequeue();
            if (closed[cur]) continue;
            closed[cur] = true;
            expanded++;

            if (cur == goalId)
            {
                var path = new List<(int R, int C)>();
                for (int p = goalId; p != -1; p = parent[p])
                {
                    path.Add((p / cols, p % cols));
                }
                path.Reverse();
                return new AStarResult(gScore[goalId], expanded, path);
            }

            int r = cur / cols;
            int c = cur % cols;
            int nextG = gScore[cur] + 1;

            foreach (var (dr, dc) in dirs)
            {
                int nr = r + dr;
                int nc = c + dc;
                if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || blocked[nr, nc]) continue;
                int nid = nr * cols + nc;
                if (closed[nid] || nextG >= gScore[nid]) continue;

                gScore[nid] = nextG;
                parent[nid] = cur;
                int h = Manhattan(nr, nc, goal);
                pq.Enqueue(nid, (nextG + h, h));
            }
        }

        return new AStarResult(-1, expanded, []);
    }
}
