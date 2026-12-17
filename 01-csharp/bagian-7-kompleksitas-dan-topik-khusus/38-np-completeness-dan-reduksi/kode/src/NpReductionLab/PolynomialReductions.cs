namespace NpReductionLab;

public sealed record ThreeSatInstance(int NumVars, IReadOnlyList<int[]> Clauses);

public sealed record GraphReductionResult(
    int VertexCount,
    IReadOnlyList<(int U, int V)> Edges,
    int TargetK);

public static class PolynomialReductions
{
    public static bool IsSatisfiableBruteForce(ThreeSatInstance instance)
    {
        int total = 1 << instance.NumVars;
        for (int mask = 0; mask < total; mask++)
        {
            bool allOk = true;
            foreach (int[] clause in instance.Clauses)
            {
                bool ok = false;
                foreach (int lit in clause)
                {
                    int v = Math.Abs(lit) - 1;
                    bool val = (mask & (1 << v)) != 0;
                    if (lit > 0 ? val : !val)
                    {
                        ok = true;
                        break;
                    }
                }
                if (!ok)
                {
                    allOk = false;
                    break;
                }
            }
            if (allOk) return true;
        }
        return false;
    }

    /// <summary>
    /// Reduksi polinomial 3-SAT <=_p CLIQUE:
    /// tiap literal pada klausa i menjadi simpul; edge menghubungkan dua simpul
    /// dari klausa berbeda yang literalnya konsisten (l1 != -l2).
    /// </summary>
    public static GraphReductionResult ReduceThreeSatToClique(ThreeSatInstance instance)
    {
        int k = instance.Clauses.Count;
        var offsets = new int[k];
        int totalVertices = 0;
        for (int i = 0; i < k; i++)
        {
            offsets[i] = totalVertices;
            totalVertices += instance.Clauses[i].Length;
        }

        var edges = new List<(int U, int V)>();
        for (int c1 = 0; c1 < k; c1++)
        {
            for (int c2 = c1 + 1; c2 < k; c2++)
            {
                for (int i = 0; i < instance.Clauses[c1].Length; i++)
                {
                    for (int j = 0; j < instance.Clauses[c2].Length; j++)
                    {
                        int lit1 = instance.Clauses[c1][i];
                        int lit2 = instance.Clauses[c2][j];
                        if (lit1 != -lit2)
                        {
                            edges.Add((offsets[c1] + i, offsets[c2] + j));
                        }
                    }
                }
            }
        }

        return new GraphReductionResult(totalVertices, edges, k);
    }

    /// <summary>
    /// Reduksi polinomial CLIQUE <=_p VERTEX-COVER melalui graf komplemen G_bar
    /// dengan target k' = n - k.
    /// </summary>
    public static GraphReductionResult ReduceCliqueToVertexCover(GraphReductionResult cliqueInstance)
    {
        int n = cliqueInstance.VertexCount;
        var present = new bool[n, n];
        foreach (var (u, v) in cliqueInstance.Edges)
        {
            present[u, v] = true;
            present[v, u] = true;
        }

        var compEdges = new List<(int U, int V)>();
        for (int u = 0; u < n; u++)
        {
            for (int v = u + 1; v < n; v++)
            {
                if (!present[u, v])
                {
                    compEdges.Add((u, v));
                }
            }
        }

        return new GraphReductionResult(n, compEdges, n - cliqueInstance.TargetK);
    }

    public static bool HasCliqueBruteForce(GraphReductionResult g)
    {
        int n = g.VertexCount;
        int k = g.TargetK;
        if (k == 0) return true;
        if (k > n) return false;

        var adj = new int[n];
        foreach (var (u, v) in g.Edges)
        {
            adj[u] |= 1 << v;
            adj[v] |= 1 << u;
        }

        int limit = 1 << n;
        for (int mask = 0; mask < limit; mask++)
        {
            if (int.PopCount(mask) != k) continue;
            bool isClique = true;
            for (int u = 0; u < n; u++)
            {
                if ((mask & (1 << u)) == 0) continue;
                int others = mask & ~(1 << u);
                if ((adj[u] & others) != others)
                {
                    isClique = false;
                    break;
                }
            }
            if (isClique) return true;
        }
        return false;
    }

    public static bool HasVertexCoverBruteForce(GraphReductionResult g)
    {
        int n = g.VertexCount;
        int k = g.TargetK;
        if (k < 0) return false;

        int limit = 1 << n;
        for (int mask = 0; mask < limit; mask++)
        {
            if (int.PopCount(mask) > k) continue;
            bool coversAll = true;
            foreach (var (u, v) in g.Edges)
            {
                if ((mask & (1 << u)) == 0 && (mask & (1 << v)) == 0)
                {
                    coversAll = false;
                    break;
                }
            }
            if (coversAll) return true;
        }
        return false;
    }
}
