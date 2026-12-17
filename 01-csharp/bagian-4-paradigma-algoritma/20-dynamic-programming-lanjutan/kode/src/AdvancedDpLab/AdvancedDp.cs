namespace AdvancedDpLab;

public static class AdvancedDp
{
    /// <summary>
    /// Interval DP: Matrix Chain Multiplication dalam O(n^3).
    /// dims memiliki panjang m + 1 untuk m matriks.
    /// </summary>
    public static int MatrixChainOrder(ReadOnlySpan<int> dims)
    {
        if (dims.Length < 2) throw new ArgumentException("Minimal 1 matriks (dims.Length >= 2)");
        int m = dims.Length - 1;
        var dp = new int[m, m];

        for (int len = 2; len <= m; len++)
        {
            for (int i = 0; i <= m - len; i++)
            {
                int j = i + len - 1;
                int best = int.MaxValue;
                for (int k = i; k < j; k++)
                {
                    int cost = dp[i, k] + dp[k + 1, j] + dims[i] * dims[k + 1] * dims[j + 1];
                    if (cost < best) best = cost;
                }
                dp[i, j] = best;
            }
        }
        return dp[0, m - 1];
    }

    /// <summary>
    /// Tree DP + Rerooting dalam O(n): menghitung jumlah jarak dari setiap node ke seluruh node lain.
    /// </summary>
    public static long[] SumOfDistancesInTree(int n, ReadOnlySpan<(int U, int V)> edges)
    {
        var adj = new List<int>[n];
        for (int i = 0; i < n; i++) adj[i] = [];
        foreach (var (u, v) in edges)
        {
            adj[u].Add(v);
            adj[v].Add(u);
        }

        var count = new int[n];
        var ans = new long[n];

        void Dfs1(int u, int parent)
        {
            count[u] = 1;
            foreach (int v in adj[u])
            {
                if (v == parent) continue;
                Dfs1(v, u);
                count[u] += count[v];
                ans[u] += ans[v] + count[v];
            }
        }

        void Dfs2(int u, int parent)
        {
            foreach (int v in adj[u])
            {
                if (v == parent) continue;
                ans[v] = ans[u] - count[v] + (n - count[v]);
                Dfs2(v, u);
            }
        }

        Dfs1(0, -1);
        Dfs2(0, -1);
        return ans;
    }

    /// <summary>
    /// Bitmask DP Held-Karp untuk TSP tur tertutup berawal/berakhir di simpul 0 dalam O(n^2 2^n).
    /// </summary>
    public static long HeldKarpTsp(long[,] dist)
    {
        int n = dist.GetLength(0);
        if (n <= 1) return 0;
        int fullMask = 1 << n;
        const long Inf = long.MaxValue / 4;
        var dp = new long[fullMask, n];
        for (int m = 0; m < fullMask; m++)
            for (int i = 0; i < n; i++)
                dp[m, i] = Inf;

        dp[1, 0] = 0;
        for (int mask = 1; mask < fullMask; mask++)
        {
            if ((mask & 1) == 0) continue;
            for (int u = 0; u < n; u++)
            {
                long cur = dp[mask, u];
                if (cur >= Inf) continue;
                for (int v = 1; v < n; v++)
                {
                    if ((mask & (1 << v)) != 0) continue;
                    int nextMask = mask | (1 << v);
                    long cand = cur + dist[u, v];
                    if (cand < dp[nextMask, v]) dp[nextMask, v] = cand;
                }
            }
        }

        long best = Inf;
        int all = fullMask - 1;
        for (int u = 1; u < n; u++)
        {
            best = Math.Min(best, dp[all, u] + dist[u, 0]);
        }
        return best;
    }

    /// <summary>
    /// Digit DP: menghitung banyaknya bilangan bulat x in [0, upper] dengan jumlah digit == targetSum.
    /// </summary>
    public static long CountNumbersWithDigitSum(int upper, int targetSum)
    {
        if (upper < 0 || targetSum < 0) return 0;
        string s = upper.ToString();
        int n = s.Length;
        var memo = new long[n, targetSum + 1, 2];
        for (int i = 0; i < n; i++)
            for (int sum = 0; sum <= targetSum; sum++)
                memo[i, sum, 0] = memo[i, sum, 1] = -1;

        long Solve(int pos, int sum, int tight)
        {
            if (sum > targetSum) return 0;
            if (pos == n) return sum == targetSum ? 1 : 0;
            if (memo[pos, sum, tight] != -1) return memo[pos, sum, tight];

            int limit = tight == 1 ? s[pos] - '0' : 9;
            long total = 0;
            for (int d = 0; d <= limit; d++)
            {
                int nextTight = tight == 1 && d == limit ? 1 : 0;
                total += Solve(pos + 1, sum + d, nextTight);
            }
            return memo[pos, sum, tight] = total;
        }

        return Solve(0, 0, 1);
    }
}
