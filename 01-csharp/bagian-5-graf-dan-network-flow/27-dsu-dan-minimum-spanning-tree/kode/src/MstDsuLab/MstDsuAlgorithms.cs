namespace MstDsuLab;

public readonly record struct WeightedEdge(int U, int V, long Weight);

public sealed class MstResult
{
    public long TotalWeight { get; }
    public IReadOnlyList<WeightedEdge> Edges { get; }
    public bool IsConnected { get; }

    public MstResult(long totalWeight, IReadOnlyList<WeightedEdge> edges, bool isConnected)
    {
        TotalWeight = totalWeight;
        Edges = edges;
        IsConnected = isConnected;
    }
}

/// <summary>
/// Disjoint Set Union (Union-Find) dengan Union by Rank dan Path Compression O(alpha(n)).
/// </summary>
public sealed class DisjointSetUnion
{
    private readonly int[] _parent;
    private readonly int[] _rank;

    public int ComponentCount { get; private set; }

    public DisjointSetUnion(int count)
    {
        if (count < 0) throw new ArgumentOutOfRangeException(nameof(count));
        _parent = new int[count];
        _rank = new int[count];
        for (int i = 0; i < count; i++) _parent[i] = i;
        ComponentCount = count;
    }

    public int Find(int x)
    {
        if (x < 0 || x >= _parent.Length)
            throw new ArgumentOutOfRangeException(nameof(x));

        int root = x;
        while (_parent[root] != root)
        {
            root = _parent[root];
        }

        int cur = x;
        while (cur != root)
        {
            int next = _parent[cur];
            _parent[cur] = root;
            cur = next;
        }
        return root;
    }

    public bool Union(int a, int b)
    {
        int ra = Find(a);
        int rb = Find(b);
        if (ra == rb) return false;

        if (_rank[ra] < _rank[rb])
        {
            _parent[ra] = rb;
        }
        else if (_rank[ra] > _rank[rb])
        {
            _parent[rb] = ra;
        }
        else
        {
            _parent[rb] = ra;
            _rank[ra]++;
        }
        ComponentCount--;
        return true;
    }

    public void AssertInvariants()
    {
        int roots = 0;
        for (int i = 0; i < _parent.Length; i++)
        {
            if (_parent[i] < 0 || _parent[i] >= _parent.Length)
                throw new InvalidOperationException($"Parent indeks {i} di luar batas.");
            if (_parent[i] == i)
            {
                roots++;
            }
            else if (_rank[_parent[i]] < _rank[i])
            {
                throw new InvalidOperationException($"Rank parent lebih kecil dari anak pada {i}.");
            }
        }
        if (roots != ComponentCount)
            throw new InvalidOperationException($"Jumlah root ({roots}) != ComponentCount ({ComponentCount}).");
    }
}

public static class MstDsuAlgorithms
{
    public static MstResult KruskalMst(int n, IReadOnlyList<WeightedEdge> edges)
    {
        if (n < 0) throw new ArgumentOutOfRangeException(nameof(n));
        if (n == 0) return new MstResult(0, [], true);

        var sorted = edges.ToArray();
        Array.Sort(sorted, (a, b) => a.Weight.CompareTo(b.Weight));

        var dsu = new DisjointSetUnion(n);
        var chosen = new List<WeightedEdge>(Math.Max(0, n - 1));
        long total = 0;

        foreach (var e in sorted)
        {
            if (dsu.Union(e.U, e.V))
            {
                chosen.Add(e);
                total += e.Weight;
                if (chosen.Count == n - 1) break;
            }
        }

        dsu.AssertInvariants();
        return new MstResult(total, chosen, dsu.ComponentCount == 1);
    }

    public static MstResult PrimMst(int n, IReadOnlyList<WeightedEdge> edges)
    {
        if (n < 0) throw new ArgumentOutOfRangeException(nameof(n));
        if (n == 0) return new MstResult(0, [], true);

        var adj = new List<(int To, long Weight)>[n];
        for (int i = 0; i < n; i++) adj[i] = [];
        foreach (var e in edges)
        {
            if (e.U == e.V) continue;
            adj[e.U].Add((e.V, e.Weight));
            adj[e.V].Add((e.U, e.Weight));
        }

        var inMst = new bool[n];
        var pq = new PriorityQueue<(int Node, int Parent, long Weight), long>();
        inMst[0] = true;
        int visited = 1;
        foreach (var (to, w) in adj[0])
        {
            pq.Enqueue((to, 0, w), w);
        }

        var chosen = new List<WeightedEdge>(Math.Max(0, n - 1));
        long total = 0;

        while (pq.Count > 0 && visited < n)
        {
            var (u, parent, w) = pq.Dequeue();
            if (inMst[u]) continue;

            inMst[u] = true;
            visited++;
            total += w;
            chosen.Add(new WeightedEdge(parent, u, w));

            foreach (var (next, nextW) in adj[u])
            {
                if (!inMst[next])
                {
                    pq.Enqueue((next, u, nextW), nextW);
                }
            }
        }

        return new MstResult(total, chosen, visited == n);
    }
}
