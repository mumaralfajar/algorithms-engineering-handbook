namespace DirectedGraphLab;

public readonly record struct UndirectedEdge(int U, int V);

public sealed class ConnectivityResult
{
    public IReadOnlyList<UndirectedEdge> Bridges { get; }
    public IReadOnlyList<int> ArticulationPoints { get; }

    public ConnectivityResult(
        IReadOnlyList<UndirectedEdge> bridges,
        IReadOnlyList<int> articulationPoints)
    {
        Bridges = bridges;
        ArticulationPoints = articulationPoints;
    }
}

public static class DirectedGraphAlgorithms
{
    public static int[]? KahnTopologicalSort(int n, IReadOnlyList<(int U, int V)> edges)
    {
        if (n < 0) throw new ArgumentOutOfRangeException(nameof(n));
        var adj = new List<int>[n];
        for (int i = 0; i < n; i++) adj[i] = [];
        var inDegree = new int[n];

        foreach (var (u, v) in edges)
        {
            adj[u].Add(v);
            inDegree[v]++;
        }

        var queue = new Queue<int>();
        for (int i = 0; i < n; i++)
        {
            if (inDegree[i] == 0) queue.Enqueue(i);
        }

        var order = new List<int>(n);
        while (queue.Count > 0)
        {
            int u = queue.Dequeue();
            order.Add(u);
            foreach (int v in adj[u])
            {
                inDegree[v]--;
                if (inDegree[v] == 0) queue.Enqueue(v);
            }
        }

        return order.Count == n ? [.. order] : null;
    }

    public static List<List<int>> TarjanScc(int n, IReadOnlyList<(int U, int V)> edges)
    {
        if (n < 0) throw new ArgumentOutOfRangeException(nameof(n));
        var adj = new List<int>[n];
        for (int i = 0; i < n; i++) adj[i] = [];
        foreach (var (u, v) in edges) adj[u].Add(v);

        var disc = new int[n];
        var low = new int[n];
        var onStack = new bool[n];
        Array.Fill(disc, -1);
        var stack = new Stack<int>();
        var sccs = new List<List<int>>();
        int timer = 0;

        void StrongConnect(int u)
        {
            disc[u] = low[u] = timer++;
            stack.Push(u);
            onStack[u] = true;

            foreach (int v in adj[u])
            {
                if (disc[v] == -1)
                {
                    StrongConnect(v);
                    if (low[v] < low[u]) low[u] = low[v];
                }
                else if (onStack[v])
                {
                    if (disc[v] < low[u]) low[u] = disc[v];
                }
            }

            if (low[u] == disc[u])
            {
                var comp = new List<int>();
                while (true)
                {
                    int w = stack.Pop();
                    onStack[w] = false;
                    comp.Add(w);
                    if (w == u) break;
                }
                sccs.Add(comp);
            }
        }

        for (int i = 0; i < n; i++)
        {
            if (disc[i] == -1) StrongConnect(i);
        }

        return sccs;
    }

    public static List<List<int>> KosarajuScc(int n, IReadOnlyList<(int U, int V)> edges)
    {
        if (n < 0) throw new ArgumentOutOfRangeException(nameof(n));
        var adj = new List<int>[n];
        var rev = new List<int>[n];
        for (int i = 0; i < n; i++)
        {
            adj[i] = [];
            rev[i] = [];
        }
        foreach (var (u, v) in edges)
        {
            adj[u].Add(v);
            rev[v].Add(u);
        }

        var visited = new bool[n];
        var finishOrder = new List<int>(n);

        void Dfs1(int u)
        {
            visited[u] = true;
            foreach (int v in adj[u])
            {
                if (!visited[v]) Dfs1(v);
            }
            finishOrder.Add(u);
        }

        for (int i = 0; i < n; i++)
        {
            if (!visited[i]) Dfs1(i);
        }

        Array.Fill(visited, false);
        var sccs = new List<List<int>>();

        void Dfs2(int u, List<int> comp)
        {
            visited[u] = true;
            comp.Add(u);
            foreach (int v in rev[u])
            {
                if (!visited[v]) Dfs2(v, comp);
            }
        }

        for (int idx = finishOrder.Count - 1; idx >= 0; idx--)
        {
            int u = finishOrder[idx];
            if (!visited[u])
            {
                var comp = new List<int>();
                Dfs2(u, comp);
                sccs.Add(comp);
            }
        }

        return sccs;
    }

    public static ConnectivityResult FindBridgesAndArticulationPoints(
        int n,
        IReadOnlyList<(int U, int V)> undirectedEdges)
    {
        if (n < 0) throw new ArgumentOutOfRangeException(nameof(n));
        var adj = new List<(int To, int EdgeId)>[n];
        for (int i = 0; i < n; i++) adj[i] = [];

        for (int id = 0; id < undirectedEdges.Count; id++)
        {
            var (u, v) = undirectedEdges[id];
            if (u == v) continue; // self-loop tidak pernah menjadi bridge atau memengaruhi articulation
            adj[u].Add((v, id));
            adj[v].Add((u, id));
        }

        var disc = new int[n];
        var low = new int[n];
        Array.Fill(disc, -1);
        var isArticulation = new bool[n];
        var bridges = new List<UndirectedEdge>();
        int timer = 0;

        void Dfs(int u, int parentEdgeId)
        {
            disc[u] = low[u] = timer++;
            int children = 0;

            foreach (var (v, edgeId) in adj[u])
            {
                if (edgeId == parentEdgeId) continue;
                if (disc[v] != -1)
                {
                    if (disc[v] < low[u]) low[u] = disc[v];
                }
                else
                {
                    children++;
                    Dfs(v, edgeId);
                    if (low[v] < low[u]) low[u] = low[v];

                    if (parentEdgeId != -1 && low[v] >= disc[u])
                    {
                        isArticulation[u] = true;
                    }
                    if (low[v] > disc[u])
                    {
                        bridges.Add(u < v ? new UndirectedEdge(u, v) : new UndirectedEdge(v, u));
                    }
                }
            }

            if (parentEdgeId == -1 && children > 1)
            {
                isArticulation[u] = true;
            }
        }

        for (int i = 0; i < n; i++)
        {
            if (disc[i] == -1) Dfs(i, -1);
        }

        var artPoints = new List<int>();
        for (int i = 0; i < n; i++)
        {
            if (isArticulation[i]) artPoints.Add(i);
        }
        bridges.Sort((a, b) => a.U != b.U ? a.U.CompareTo(b.U) : a.V.CompareTo(b.V));
        return new ConnectivityResult(bridges, artPoints);
    }
}
