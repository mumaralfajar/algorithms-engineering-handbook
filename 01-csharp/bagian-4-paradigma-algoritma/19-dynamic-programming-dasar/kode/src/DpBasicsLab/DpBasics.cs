namespace DpBasicsLab;

public static class DpBasics
{
    public static string LcsWithReconstruction(string a, string b)
    {
        int m = a.Length, n = b.Length;
        var dp = new int[m + 1, n + 1];
        for (int i = 1; i <= m; i++)
        {
            for (int j = 1; j <= n; j++)
            {
                dp[i, j] = a[i - 1] == b[j - 1]
                    ? dp[i - 1, j - 1] + 1
                    : Math.Max(dp[i - 1, j], dp[i, j - 1]);
            }
        }

        var chars = new Stack<char>(dp[m, n]);
        int x = m, y = n;
        while (x > 0 && y > 0)
        {
            if (a[x - 1] == b[y - 1])
            {
                chars.Push(a[x - 1]);
                x--;
                y--;
            }
            else if (dp[x - 1, y] >= dp[x, y - 1])
            {
                x--;
            }
            else
            {
                y--;
            }
        }
        return new string(chars.ToArray());
    }

    public static (int MaxValue, List<int> ChosenIndices) Knapsack01WithItems(
        ReadOnlySpan<int> weights,
        ReadOnlySpan<int> values,
        int capacity)
    {
        if (weights.Length != values.Length) throw new ArgumentException("Panjang weights != values");
        if (capacity < 0) throw new ArgumentOutOfRangeException(nameof(capacity));

        int n = weights.Length;
        var dp = new int[n + 1, capacity + 1];

        for (int i = 1; i <= n; i++)
        {
            int w = weights[i - 1];
            int v = values[i - 1];
            for (int cap = 0; cap <= capacity; cap++)
            {
                int best = dp[i - 1, cap];
                if (w <= cap)
                {
                    best = Math.Max(best, dp[i - 1, cap - w] + v);
                }
                dp[i, cap] = best;
            }
        }

        var chosen = new List<int>();
        int rem = capacity;
        for (int i = n; i >= 1; i--)
        {
            if (dp[i, rem] != dp[i - 1, rem])
            {
                chosen.Add(i - 1);
                rem -= weights[i - 1];
            }
        }
        chosen.Reverse();
        return (dp[n, capacity], chosen);
    }

    public static int Knapsack01Memoized(int[] weights, int[] values, int capacity)
    {
        if (weights.Length != values.Length) throw new ArgumentException("Panjang weights != values");
        if (capacity < 0) throw new ArgumentOutOfRangeException(nameof(capacity));

        var memo = new int[weights.Length, capacity + 1];
        for (int i = 0; i < weights.Length; i++)
            for (int c = 0; c <= capacity; c++)
                memo[i, c] = -1;

        return Solve(0, capacity);

        int Solve(int idx, int rem)
        {
            if (idx == weights.Length || rem == 0) return 0;
            if (memo[idx, rem] != -1) return memo[idx, rem];

            int best = Solve(idx + 1, rem);
            if (weights[idx] <= rem)
            {
                best = Math.Max(best, values[idx] + Solve(idx + 1, rem - weights[idx]));
            }
            return memo[idx, rem] = best;
        }
    }

    public static int EditDistance(string a, string b)
    {
        int m = a.Length, n = b.Length;
        var prev = new int[n + 1];
        var curr = new int[n + 1];
        for (int j = 0; j <= n; j++) prev[j] = j;

        for (int i = 1; i <= m; i++)
        {
            curr[0] = i;
            for (int j = 1; j <= n; j++)
            {
                int cost = a[i - 1] == b[j - 1] ? 0 : 1;
                curr[j] = Math.Min(
                    Math.Min(prev[j] + 1, curr[j - 1] + 1),
                    prev[j - 1] + cost);
            }
            (prev, curr) = (curr, prev);
        }
        return prev[n];
    }
}
