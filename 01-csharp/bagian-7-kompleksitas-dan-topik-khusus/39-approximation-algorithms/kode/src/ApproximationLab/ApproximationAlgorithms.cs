namespace ApproximationLab;

public sealed record MetricTspResult(double TotalCost, IReadOnlyList<int> Tour);

public sealed record KnapsackFptasResult(int ApproxValue, IReadOnlyList<int> SelectedIndices);

public static class ApproximationAlgorithms
{
    /// <summary>
    /// 2-Approximation Vertex Cover: ambil edge tak tertutup (u, v) dan masukkan keduanya.
    /// Dijamin |C| <= 2 * OPT.
    /// </summary>
    public static HashSet<int> VertexCover2Approx(
        int n,
        IReadOnlyList<(int U, int V)> edges)
    {
        var cover = new HashSet<int>();
        foreach (var (u, v) in edges)
        {
            if (u < 0 || u >= n || v < 0 || v >= n)
                throw new ArgumentOutOfRangeException(nameof(edges));
            if (!cover.Contains(u) && !cover.Contains(v))
            {
                cover.Add(u);
                cover.Add(v);
            }
        }
        return cover;
    }

    /// <summary>
    /// 2-Approximation Metric TSP: Prim MST -> Preorder DFS -> shortcutting.
    /// </summary>
    public static MetricTspResult MetricTsp2Approx(double[,] dist)
    {
        int n = dist.GetLength(0);
        if (n == 0) return new MetricTspResult(0, []);
        if (n == 1) return new MetricTspResult(0, [0, 0]);

        var inMst = new bool[n];
        var minEdge = new double[n];
        var parent = new int[n];
        Array.Fill(minEdge, double.PositiveInfinity);
        Array.Fill(parent, -1);
        minEdge[0] = 0;

        var treeAdj = new List<int>[n];
        for (int i = 0; i < n; i++) treeAdj[i] = [];

        for (int step = 0; step < n; step++)
        {
            int u = -1;
            for (int i = 0; i < n; i++)
            {
                if (!inMst[i] && (u == -1 || minEdge[i] < minEdge[u])) u = i;
            }
            inMst[u] = true;
            if (parent[u] != -1)
            {
                treeAdj[parent[u]].Add(u);
                treeAdj[u].Add(parent[u]);
            }
            for (int v = 0; v < n; v++)
            {
                if (!inMst[v] && dist[u, v] < minEdge[v])
                {
                    minEdge[v] = dist[u, v];
                    parent[v] = u;
                }
            }
        }

        var tour = new List<int>(n + 1);
        var visited = new bool[n];
        void Preorder(int u)
        {
            visited[u] = true;
            tour.Add(u);
            foreach (int v in treeAdj[u])
            {
                if (!visited[v]) Preorder(v);
            }
        }
        Preorder(0);
        tour.Add(0);

        double totalCost = 0;
        for (int i = 0; i < tour.Count - 1; i++)
        {
            totalCost += dist[tour[i], tour[i + 1]];
        }
        return new MetricTspResult(totalCost, tour);
    }

    /// <summary>
    /// FPTAS 0/1 Knapsack: menskalakan nilai dengan K = (epsilon * vMax) / n
    /// lalu menjalankan DP berbasis nilai dalam O(n^3 / epsilon).
    /// </summary>
    public static KnapsackFptasResult KnapsackFptas(
        IReadOnlyList<int> weights,
        IReadOnlyList<int> values,
        int capacity,
        double epsilon)
    {
        int n = weights.Count;
        if (n != values.Count) throw new ArgumentException("Panjang weights != values.");
        if (epsilon <= 0 || epsilon >= 1) throw new ArgumentOutOfRangeException(nameof(epsilon));

        int vMax = 0;
        for (int i = 0; i < n; i++)
        {
            if (weights[i] <= capacity && values[i] > vMax) vMax = values[i];
        }
        if (vMax == 0) return new KnapsackFptasResult(0, []);

        double k = (epsilon * vMax) / n;
        var scaled = new int[n];
        int totalScaled = 0;
        for (int i = 0; i < n; i++)
        {
            scaled[i] = k > 0 ? (int)Math.Floor(values[i] / k) : values[i];
            if (weights[i] <= capacity) totalScaled += scaled[i];
        }

        const int Inf = int.MaxValue / 4;
        var dp = new int[totalScaled + 1];
        Array.Fill(dp, Inf);
        dp[0] = 0;

        var choice = new bool[n, totalScaled + 1];
        for (int i = 0; i < n; i++)
        {
            int w = weights[i];
            int sv = scaled[i];
            if (w > capacity) continue;
            for (int v = totalScaled; v >= sv; v--)
            {
                if (dp[v - sv] + w < dp[v])
                {
                    dp[v] = dp[v - sv] + w;
                    choice[i, v] = true;
                }
            }
        }

        int bestScaled = 0;
        for (int v = totalScaled; v >= 0; v--)
        {
            if (dp[v] <= capacity)
            {
                bestScaled = v;
                break;
            }
        }

        var selected = new List<int>();
        int curV = bestScaled;
        int actualValue = 0;
        for (int i = n - 1; i >= 0; i--)
        {
            if (curV >= scaled[i] && choice[i, curV])
            {
                selected.Add(i);
                actualValue += values[i];
                curV -= scaled[i];
            }
        }
        selected.Reverse();
        return new KnapsackFptasResult(actualValue, selected);
    }
}
