namespace NetworkFlowLab;

public readonly record struct FlowEdgeSpec(int U, int V, long Capacity);

internal sealed class ResidualEdge
{
    public int To { get; }
    public int Rev { get; }
    public long Cap { get; set; }
    public long OriginalCap { get; }

    public ResidualEdge(int to, int rev, long cap, long originalCap)
    {
        To = to;
        Rev = rev;
        Cap = cap;
        OriginalCap = originalCap;
    }
}

public sealed class MinCutResult
{
    public IReadOnlySet<int> SourceSide { get; }
    public long CutCapacity { get; }

    public MinCutResult(IReadOnlySet<int> sourceSide, long cutCapacity)
    {
        SourceSide = sourceSide;
        CutCapacity = cutCapacity;
    }
}

/// <summary>
/// Edmonds-Karp Maximum Flow O(V * E^2) menggunakan BFS lintasan terpendek pada residual network.
/// </summary>
public sealed class EdmondsKarpSolver
{
    private readonly List<ResidualEdge>[] _graph;

    public EdmondsKarpSolver(int vertexCount)
    {
        if (vertexCount <= 0) throw new ArgumentOutOfRangeException(nameof(vertexCount));
        _graph = new List<ResidualEdge>[vertexCount];
        for (int i = 0; i < vertexCount; i++) _graph[i] = [];
    }

    public void AddEdge(int u, int v, long capacity)
    {
        if (capacity < 0) throw new ArgumentOutOfRangeException(nameof(capacity));
        var fwd = new ResidualEdge(v, _graph[v].Count, capacity, capacity);
        var rev = new ResidualEdge(u, _graph[u].Count, 0, 0);
        _graph[u].Add(fwd);
        _graph[v].Add(rev);
    }

    public long MaxFlow(int source, int sink)
    {
        if (source == sink) return 0;
        int n = _graph.Length;
        var parentNode = new int[n];
        var parentEdge = new int[n];
        long totalFlow = 0;

        while (true)
        {
            Array.Fill(parentNode, -1);
            var queue = new Queue<int>();
            parentNode[source] = source;
            queue.Enqueue(source);

            while (queue.Count > 0 && parentNode[sink] == -1)
            {
                int u = queue.Dequeue();
                for (int i = 0; i < _graph[u].Count; i++)
                {
                    var e = _graph[u][i];
                    if (parentNode[e.To] == -1 && e.Cap > 0)
                    {
                        parentNode[e.To] = u;
                        parentEdge[e.To] = i;
                        queue.Enqueue(e.To);
                    }
                }
            }

            if (parentNode[sink] == -1) break;

            long push = long.MaxValue;
            for (int v = sink; v != source; v = parentNode[v])
            {
                var e = _graph[parentNode[v]][parentEdge[v]];
                if (e.Cap < push) push = e.Cap;
            }

            for (int v = sink; v != source; v = parentNode[v])
            {
                int u = parentNode[v];
                var e = _graph[u][parentEdge[v]];
                e.Cap -= push;
                _graph[v][e.Rev].Cap += push;
            }

            totalFlow += push;
        }

        return totalFlow;
    }
}

/// <summary>
/// Dinic Maximum Flow: Level Graph (BFS) + Blocking Flow dengan current-arc optimization.
/// </summary>
public sealed class DinicSolver
{
    private readonly List<ResidualEdge>[] _graph;
    private readonly int[] _level;
    private readonly int[] _ptr;

    public DinicSolver(int vertexCount)
    {
        if (vertexCount <= 0) throw new ArgumentOutOfRangeException(nameof(vertexCount));
        _graph = new List<ResidualEdge>[vertexCount];
        for (int i = 0; i < vertexCount; i++) _graph[i] = [];
        _level = new int[vertexCount];
        _ptr = new int[vertexCount];
    }

    public void AddEdge(int u, int v, long capacity)
    {
        if (capacity < 0) throw new ArgumentOutOfRangeException(nameof(capacity));
        var fwd = new ResidualEdge(v, _graph[v].Count, capacity, capacity);
        var rev = new ResidualEdge(u, _graph[u].Count, 0, 0);
        _graph[u].Add(fwd);
        _graph[v].Add(rev);
    }

    public long MaxFlow(int source, int sink)
    {
        if (source == sink) return 0;
        long totalFlow = 0;

        while (BuildLevelGraph(source, sink))
        {
            Array.Fill(_ptr, 0);
            while (true)
            {
                long pushed = DfsBlocking(source, sink, long.MaxValue);
                if (pushed == 0) break;
                totalFlow += pushed;
            }
        }

        return totalFlow;
    }

    public MinCutResult ExtractMinCut(int source)
    {
        var reachable = new HashSet<int> { source };
        var queue = new Queue<int>();
        queue.Enqueue(source);

        while (queue.Count > 0)
        {
            int u = queue.Dequeue();
            foreach (var e in _graph[u])
            {
                if (e.Cap > 0 && reachable.Add(e.To))
                {
                    queue.Enqueue(e.To);
                }
            }
        }

        long cutCap = 0;
        foreach (int u in reachable)
        {
            foreach (var e in _graph[u])
            {
                if (e.OriginalCap > 0 && !reachable.Contains(e.To))
                {
                    cutCap += e.OriginalCap;
                }
            }
        }

        return new MinCutResult(reachable, cutCap);
    }

    private bool BuildLevelGraph(int source, int sink)
    {
        Array.Fill(_level, -1);
        _level[source] = 0;
        var queue = new Queue<int>();
        queue.Enqueue(source);

        while (queue.Count > 0)
        {
            int u = queue.Dequeue();
            foreach (var e in _graph[u])
            {
                if (e.Cap > 0 && _level[e.To] == -1)
                {
                    _level[e.To] = _level[u] + 1;
                    queue.Enqueue(e.To);
                }
            }
        }

        return _level[sink] != -1;
    }

    private long DfsBlocking(int u, int sink, long pushed)
    {
        if (pushed == 0 || u == sink) return pushed;

        for (; _ptr[u] < _graph[u].Count; _ptr[u]++)
        {
            var e = _graph[u][_ptr[u]];
            if (_level[e.To] != _level[u] + 1 || e.Cap == 0) continue;

            long tr = DfsBlocking(e.To, sink, Math.Min(pushed, e.Cap));
            if (tr == 0) continue;

            e.Cap -= tr;
            _graph[e.To][e.Rev].Cap += tr;
            return tr;
        }

        return 0;
    }
}

public static class NetworkFlowAlgorithms
{
    public static int MaxBipartiteMatching(
        int leftCount,
        int rightCount,
        IReadOnlyList<(int Left, int Right)> edges)
    {
        if (leftCount < 0 || rightCount < 0)
            throw new ArgumentOutOfRangeException(nameof(leftCount));
        if (leftCount == 0 || rightCount == 0 || edges.Count == 0)
            return 0;

        int source = 0;
        int sink = leftCount + rightCount + 1;
        var dinic = new DinicSolver(sink + 1);

        for (int l = 0; l < leftCount; l++)
            dinic.AddEdge(source, 1 + l, 1);

        for (int r = 0; r < rightCount; r++)
            dinic.AddEdge(1 + leftCount + r, sink, 1);

        foreach (var (l, r) in edges)
            dinic.AddEdge(1 + l, 1 + leftCount + r, 1);

        return (int)dinic.MaxFlow(source, sink);
    }
}
