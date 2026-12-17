namespace ComplexityVerifierLab;

public static class PolynomialVerifiers
{
    public static bool VerifyHamiltonianCycle(
        int n,
        IReadOnlyList<(int U, int V)> undirectedEdges,
        IReadOnlyList<int> certificate)
    {
        if (n <= 0 || certificate.Count != n) return false;

        var adj = new HashSet<(int, int)>();
        foreach (var (u, v) in undirectedEdges)
        {
            adj.Add((u, v));
            adj.Add((v, u));
        }

        var seen = new bool[n];
        for (int i = 0; i < n; i++)
        {
            int cur = certificate[i];
            if (cur < 0 || cur >= n || seen[cur]) return false;
            seen[cur] = true;

            int next = certificate[(i + 1) % n];
            if (!adj.Contains((cur, next))) return false;
        }
        return true;
    }

    public static bool VerifySubsetSum(
        IReadOnlyList<long> numbers,
        long target,
        IReadOnlyList<int> chosenIndices)
    {
        var used = new HashSet<int>();
        long sum = 0;
        foreach (int idx in chosenIndices)
        {
            if (idx < 0 || idx >= numbers.Count || !used.Add(idx))
                return false;
            sum += numbers[idx];
        }
        return sum == target;
    }

    public static bool VerifySatAssignment(
        int numVars,
        IReadOnlyList<int[]> cnfClauses,
        IReadOnlyList<bool> assignment)
    {
        if (assignment.Count != numVars) return false;
        foreach (int[] clause in cnfClauses)
        {
            bool satisfied = false;
            foreach (int lit in clause)
            {
                if (lit == 0 || Math.Abs(lit) > numVars) return false;
                bool varVal = assignment[Math.Abs(lit) - 1];
                if (lit > 0 ? varVal : !varVal)
                {
                    satisfied = true;
                    break;
                }
            }
            if (!satisfied) return false;
        }
        return true;
    }
}
