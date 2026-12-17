namespace AllPairsLab;

public readonly record struct DirectedEdge(int U, int V, long Weight);

public sealed class FloydWarshallResult
{
    public long[,] Distances { get; }
    public int[,] Next { get; }
    public bool HasNegativeCycle { get; }

    public FloydWarshallResult(long[,] distances, int[,] next, bool hasNegativeCycle)
    {
        Distances = distances;
        Next = next;
        HasNegativeCycle = hasNegativeCycle;
    }

    public int[] ReconstructPath(int u, int v)
    {
        if (HasNegativeCycle)
            throw new InvalidOperationException("Tidak dapat merekonstruksi jalur saat terdapat siklus negatif.");
        if (Next[u, v] == -1)
            return [];

        var path = new List<int> { u };
        int cur = u;
        while (cur != v)
        {
            cur = Next[cur, v];
            if (cur == -1) return [];
            path.Add(cur);
        }
        return [.. path];
    }
}

public sealed class JohnsonResult
{
    public long[,] Distances { get; }
    public bool HasNegativeCycle { get; }

    public JohnsonResult(long[,] distances, bool hasNegativeCycle)
    {
        Distances = distances;
        HasNegativeCycle = hasNegativeCycle;
    }
}

public static class AllPairsAlgorithms
{
    public const long Unreachable = long.MaxValue / 4;

    public static FloydWarshallResult FloydWarshall(int n, IReadOnlyList<DirectedEdge> edges)
    {
        if (n <= 0) throw new ArgumentOutOfRangeException(nameof(n));
        var dist = new long[n, n];
        var next = new int[n, n];

        for (int i = 0; i < n; i++)
        {
            for (int j = 0; j < n; j++)
            {
                dist[i, j] = i == j ? 0 : Unreachable;
                next[i, j] = i == j ? i : -1;
            }
        }

        foreach (var e in edges)
        {
            if (e.Weight < dist[e.U, e.V])
            {
                dist[e.U, e.V] = e.Weight;
                next[e.U, e.V] = e.V;
            }
        }

        for (int k = 0; k < n; k++)
        {
            for (int i = 0; i < n; i++)
            {
                if (dist[i, k] >= Unreachable) continue;
                for (int j = 0; j < n; j++)
                {
                    if (dist[k, j] >= Unreachable) continue;
                    long cand = dist[i, k] + dist[k, j];
                    if (cand < dist[i, j])
                    {
                        dist[i, j] = cand;
                        next[i, j] = next[i, k];
                    }
                }
            }
        }

        bool hasNegCycle = false;
        for (int i = 0; i < n; i++)
        {
            if (dist[i, i] < 0)
            {
                hasNegCycle = true;
                break;
            }
        }

        return new FloydWarshallResult(dist, next, hasNegCycle);
    }

    public static JohnsonResult JohnsonAllPairs(int n, IReadOnlyList<DirectedEdge> edges)
    {
        if (n <= 0) throw new ArgumentOutOfRangeException(nameof(n));

        // Super-source s = n dengan edge berbobot 0 ke seluruh simpul 0..n-1
        var h = new long[n + 1];
        Array.Fill(h, Unreachable);
        h[n] = 0;

        var bfEdges = new List<DirectedEdge>(edges.Count + n);
        bfEdges.AddRange(edges);
        for (int v = 0; v < n; v++)
        {
            bfEdges.Add(new DirectedEdge(n, v, 0));
        }

        for (int iter = 0; iter < n; iter++)
        {
            bool changed = false;
            foreach (var e in bfEdges)
            {
                if (h[e.U] < Unreachable && h[e.U] + e.Weight < h[e.V])
                {
                    h[e.V] = h[e.U] + e.Weight;
                    changed = true;
                }
            }
            if (!changed) break;
        }

        foreach (var e in bfEdges)
        {
            if (h[e.U] < Unreachable && h[e.U] + e.Weight < h[e.V])
            {
                return new JohnsonResult(new long[0, 0], true);
            }
        }

        // Reweight semua edge menjadi non-negatif: w'(u, v) = w(u, v) + h[u] - h[v]
        var adj = new List<(int To, long Weight)>[n];
        for (int i = 0; i < n; i++) adj[i] = [];
        foreach (var e in edges)
        {
            long reweighted = e.Weight + h[e.U] - h[e.V];
            adj[e.U].Add((e.V, reweighted));
        }

        var distMatrix = new long[n, n];
        var d = new long[n];
        var pq = new PriorityQueue<int, long>();

        for (int src = 0; src < n; src++)
        {
            Array.Fill(d, Unreachable);
            d[src] = 0;
            pq.Clear();
            pq.Enqueue(src, 0);

            while (pq.TryDequeue(out int u, out long curD))
            {
                if (curD > d[u]) continue;
                foreach (var (v, w) in adj[u])
                {
                    long cand = curD + w;
                    if (cand < d[v])
                    {
                        d[v] = cand;
                        pq.Enqueue(v, cand);
                    }
                }
            }

            for (int dst = 0; dst < n; dst++)
            {
                distMatrix[src, dst] = d[dst] >= Unreachable
                    ? Unreachable
                    : d[dst] - h[src] + h[dst];
            }
        }

        return new JohnsonResult(distMatrix, false);
    }
}
