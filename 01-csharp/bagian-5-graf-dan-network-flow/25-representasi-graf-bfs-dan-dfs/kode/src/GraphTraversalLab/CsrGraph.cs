namespace GraphTraversalLab;

public enum EdgeKind
{
    Tree,
    Back,
    Forward,
    Cross
}

public readonly record struct ClassifiedEdge(int U, int V, EdgeKind Kind);

public sealed class BfsResult
{
    public int[] Distances { get; }
    public int[] Parents { get; }

    public BfsResult(int[] distances, int[] parents)
    {
        Distances = distances;
        Parents = parents;
    }

    public int[] ReconstructPath(int target)
    {
        if (target < 0 || target >= Distances.Length)
            throw new ArgumentOutOfRangeException(nameof(target));
        if (Distances[target] < 0)
            return [];

        var path = new List<int>();
        for (int cur = target; cur != -1; cur = Parents[cur])
        {
            path.Add(cur);
        }
        path.Reverse();
        return [.. path];
    }
}

public sealed class DfsClassificationResult
{
    public int[] DiscoveryTime { get; }
    public int[] FinishTime { get; }
    public IReadOnlyList<ClassifiedEdge> Edges { get; }
    public bool HasCycle { get; }

    public DfsClassificationResult(
        int[] discoveryTime,
        int[] finishTime,
        IReadOnlyList<ClassifiedEdge> edges,
        bool hasCycle)
    {
        DiscoveryTime = discoveryTime;
        FinishTime = finishTime;
        Edges = edges;
        HasCycle = hasCycle;
    }
}

/// <summary>
/// Representasi graf padat memori berbasis Compressed Sparse Row (CSR).
/// Memungkinkan iterasi tetangga zero-allocation melalui ReadOnlySpan&lt;int&gt;.
/// </summary>
public sealed class CsrGraph
{
    private readonly int[] _offsets;
    private readonly int[] _targets;

    public int VertexCount { get; }
    public int EdgeCount => _targets.Length;

    private CsrGraph(int vertexCount, int[] offsets, int[] targets)
    {
        VertexCount = vertexCount;
        _offsets = offsets;
        _targets = targets;
    }

    public static CsrGraph BuildDirected(int vertexCount, IReadOnlyList<(int U, int V)> edges)
    {
        if (vertexCount < 0)
            throw new ArgumentOutOfRangeException(nameof(vertexCount));

        var offsets = new int[vertexCount + 1];
        foreach (var (u, v) in edges)
        {
            ValidateVertex(u, vertexCount);
            ValidateVertex(v, vertexCount);
            offsets[u + 1]++;
        }

        for (int i = 1; i <= vertexCount; i++)
        {
            offsets[i] += offsets[i - 1];
        }

        var cursor = new int[vertexCount];
        Array.Copy(offsets, cursor, vertexCount);
        var targets = new int[edges.Count];

        foreach (var (u, v) in edges)
        {
            targets[cursor[u]++] = v;
        }

        return new CsrGraph(vertexCount, offsets, targets);
    }

    public static CsrGraph BuildUndirected(int vertexCount, IReadOnlyList<(int U, int V)> edges)
    {
        var directed = new List<(int U, int V)>(edges.Count * 2);
        foreach (var (u, v) in edges)
        {
            directed.Add((u, v));
            if (u != v)
                directed.Add((v, u));
        }
        return BuildDirected(vertexCount, directed);
    }

    public ReadOnlySpan<int> Neighbors(int u)
    {
        ValidateVertex(u, VertexCount);
        int start = _offsets[u];
        int end = _offsets[u + 1];
        return _targets.AsSpan(start, end - start);
    }

    public BfsResult BfsShortestPath(int source)
    {
        ValidateVertex(source, VertexCount);
        var dist = new int[VertexCount];
        var parent = new int[VertexCount];
        Array.Fill(dist, -1);
        Array.Fill(parent, -1);

        var queue = new Queue<int>();
        dist[source] = 0;
        queue.Enqueue(source);

        while (queue.Count > 0)
        {
            int u = queue.Dequeue();
            int nextDist = dist[u] + 1;
            var neighbors = Neighbors(u);
            for (int i = 0; i < neighbors.Length; i++)
            {
                int v = neighbors[i];
                if (dist[v] == -1)
                {
                    dist[v] = nextDist;
                    parent[v] = u;
                    queue.Enqueue(v);
                }
            }
        }

        return new BfsResult(dist, parent);
    }

    public DfsClassificationResult ClassifyDfsEdges()
    {
        var color = new byte[VertexCount]; // 0 = White, 1 = Gray, 2 = Black
        var discovery = new int[VertexCount];
        var finish = new int[VertexCount];
        var classified = new List<ClassifiedEdge>(_targets.Length);
        int time = 0;
        bool hasCycle = false;

        void Dfs(int u)
        {
            color[u] = 1;
            discovery[u] = ++time;

            int start = _offsets[u];
            int end = _offsets[u + 1];
            for (int i = start; i < end; i++)
            {
                int v = _targets[i];
                if (color[v] == 0)
                {
                    classified.Add(new ClassifiedEdge(u, v, EdgeKind.Tree));
                    Dfs(v);
                }
                else if (color[v] == 1)
                {
                    classified.Add(new ClassifiedEdge(u, v, EdgeKind.Back));
                    hasCycle = true;
                }
                else
                {
                    var kind = discovery[u] < discovery[v] ? EdgeKind.Forward : EdgeKind.Cross;
                    classified.Add(new ClassifiedEdge(u, v, kind));
                }
            }

            color[u] = 2;
            finish[u] = ++time;
        }

        for (int u = 0; u < VertexCount; u++)
        {
            if (color[u] == 0)
                Dfs(u);
        }

        return new DfsClassificationResult(discovery, finish, classified, hasCycle);
    }

    private static void ValidateVertex(int u, int vertexCount)
    {
        if (u < 0 || u >= vertexCount)
            throw new ArgumentOutOfRangeException(nameof(u), $"Simpul {u} di luar rentang [0, {vertexCount}).");
    }
}
