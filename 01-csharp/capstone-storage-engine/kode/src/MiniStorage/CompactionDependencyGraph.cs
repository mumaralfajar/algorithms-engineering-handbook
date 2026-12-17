namespace MiniStorage;

/// <summary>
/// Graf dependensi berarah antara Snapshot dan SstPageBlock.
/// Edge (dependentId -> dependencyId) berarti dependentId bergantung pada/mem-pin dependencyId.
/// </summary>
public sealed class CompactionDependencyGraph
{
    private readonly Dictionary<long, HashSet<long>> _dependencies = [];
    private readonly Dictionary<long, HashSet<long>> _dependents = [];

    public int NodeCount => _dependencies.Count;

    public void AddNode(long id)
    {
        if (!_dependencies.ContainsKey(id))
        {
            _dependencies[id] = [];
            _dependents[id] = [];
        }
    }

    public bool RemoveNode(long id)
    {
        if (!_dependencies.TryGetValue(id, out var deps)) return false;
        foreach (long dep in deps)
        {
            _dependents[dep].Remove(id);
        }
        foreach (long parent in _dependents[id])
        {
            _dependencies[parent].Remove(id);
        }
        _dependencies.Remove(id);
        _dependents.Remove(id);
        return true;
    }

    /// <summary>
    /// Menambahkan dependensi hanya jika tidak membentuk siklus (menjamin graf tetap DAG).
    /// </summary>
    public bool TryAddDependencyAcyclic(long dependentId, long dependencyId)
    {
        if (dependentId == dependencyId) return false;
        AddNode(dependentId);
        AddNode(dependencyId);

        if (_dependencies[dependentId].Contains(dependencyId))
            return true;

        // Jika dependentId sudah terjangkau dari dependencyId lewat arah dependent -> dependency,
        // menambahkan dependentId -> dependencyId akan membentuk siklus.
        if (IsReachable(dependencyId, dependentId))
            return false;

        _dependencies[dependentId].Add(dependencyId);
        _dependents[dependencyId].Add(dependentId);
        return true;
    }

    /// <summary>
    /// Menambahkan dependensi tanpa pengecekan siklus (untuk simulasi/pengujian metadata korup).
    /// </summary>
    public void AddDependencyUnchecked(long dependentId, long dependencyId)
    {
        AddNode(dependentId);
        AddNode(dependencyId);
        _dependencies[dependentId].Add(dependencyId);
        _dependents[dependencyId].Add(dependentId);
    }

    /// <summary>
    /// Mengembalikan urutan topologis di mana setiap dependency muncul sebelum dependent-nya.
    /// Mengembalikan false jika graf mengandung siklus.
    /// </summary>
    public bool TryTopologicalOrder(out IReadOnlyList<long> order)
    {
        var inDegree = new Dictionary<long, int>(_dependencies.Count);
        var ready = new SortedSet<long>();

        foreach (var (node, deps) in _dependencies)
        {
            inDegree[node] = deps.Count;
            if (deps.Count == 0) ready.Add(node);
        }

        var result = new List<long>(_dependencies.Count);
        while (ready.Count > 0)
        {
            long u = ready.Min;
            ready.Remove(u);
            result.Add(u);

            foreach (long dependent in _dependents[u])
            {
                inDegree[dependent]--;
                if (inDegree[dependent] == 0)
                {
                    ready.Add(dependent);
                }
            }
        }

        if (result.Count != _dependencies.Count)
        {
            order = [];
            return false;
        }

        order = result;
        return true;
    }

    /// <summary>
    /// Tarjan SCC O(V + E) untuk mengidentifikasi klaster siklus referensi pada metadata.
    /// </summary>
    public IReadOnlyList<IReadOnlyList<long>> FindStronglyConnectedComponents()
    {
        var disc = new Dictionary<long, int>(_dependencies.Count);
        var low = new Dictionary<long, int>(_dependencies.Count);
        var onStack = new HashSet<long>();
        var stack = new Stack<long>();
        var sccs = new List<IReadOnlyList<long>>();
        int timer = 0;

        void StrongConnect(long u)
        {
            disc[u] = low[u] = timer++;
            stack.Push(u);
            onStack.Add(u);

            foreach (long v in _dependencies[u])
            {
                if (!disc.ContainsKey(v))
                {
                    StrongConnect(v);
                    if (low[v] < low[u]) low[u] = low[v];
                }
                else if (onStack.Contains(v))
                {
                    if (disc[v] < low[u]) low[u] = disc[v];
                }
            }

            if (low[u] == disc[u])
            {
                var comp = new List<long>();
                while (true)
                {
                    long w = stack.Pop();
                    onStack.Remove(w);
                    comp.Add(w);
                    if (w == u) break;
                }
                comp.Sort();
                sccs.Add(comp);
            }
        }

        foreach (long node in _dependencies.Keys.OrderBy(k => k))
        {
            if (!disc.ContainsKey(node)) StrongConnect(node);
        }

        return sccs;
    }

    /// <summary>
    /// BFS dari activeRoots mengikuti edge dependent -> dependency.
    /// Node yang tidak terjangkau aman untuk dibersihkan (garbage collection).
    /// </summary>
    public IReadOnlyList<long> FindUnreachableNodes(IReadOnlySet<long> activeRoots)
    {
        var reachable = new HashSet<long>();
        var queue = new Queue<long>();

        foreach (long root in activeRoots)
        {
            if (_dependencies.ContainsKey(root) && reachable.Add(root))
            {
                queue.Enqueue(root);
            }
        }

        while (queue.Count > 0)
        {
            long u = queue.Dequeue();
            foreach (long dep in _dependencies[u])
            {
                if (reachable.Add(dep))
                {
                    queue.Enqueue(dep);
                }
            }
        }

        var unreachable = new List<long>();
        foreach (long node in _dependencies.Keys)
        {
            if (!reachable.Contains(node))
            {
                unreachable.Add(node);
            }
        }
        unreachable.Sort();
        return unreachable;
    }

    private bool IsReachable(long start, long target)
    {
        var visited = new HashSet<long> { start };
        var queue = new Queue<long>();
        queue.Enqueue(start);

        while (queue.Count > 0)
        {
            long u = queue.Dequeue();
            if (u == target) return true;
            foreach (long next in _dependencies[u])
            {
                if (visited.Add(next)) queue.Enqueue(next);
            }
        }
        return false;
    }
}
