package com.handbook.dsa.m20;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public final class AdvancedDp {
    private AdvancedDp() {}

    public static int matrixChainOrder(int[] dims) {
        if (dims.length < 2) throw new IllegalArgumentException("Minimal 1 matriks");
        int m = dims.length - 1;
        int[][] dp = new int[m][m];
        for (int len = 2; len <= m; len++) {
            for (int i = 0; i <= m - len; i++) {
                int j = i + len - 1;
                int best = Integer.MAX_VALUE;
                for (int k = i; k < j; k++) {
                    int cost = dp[i][k] + dp[k + 1][j] + dims[i] * dims[k + 1] * dims[j + 1];
                    if (cost < best) best = cost;
                }
                dp[i][j] = best;
            }
        }
        return dp[0][m - 1];
    }

    public static long[] sumOfDistancesInTree(int n, int[][] edges) {
        List<List<Integer>> adj = new ArrayList<>(n);
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) {
            adj.get(e[0]).add(e[1]);
            adj.get(e[1]).add(e[0]);
        }
        int[] count = new int[n];
        long[] ans = new long[n];
        dfs1(0, -1, adj, count, ans);
        dfs2(0, -1, n, adj, count, ans);
        return ans;
    }

    private static void dfs1(int u, int p, List<List<Integer>> adj, int[] count, long[] ans) {
        count[u] = 1;
        for (int v : adj.get(u)) {
            if (v == p) continue;
            dfs1(v, u, adj, count, ans);
            count[u] += count[v];
            ans[u] += ans[v] + count[v];
        }
    }

    private static void dfs2(int u, int p, int n, List<List<Integer>> adj, int[] count, long[] ans) {
        for (int v : adj.get(u)) {
            if (v == p) continue;
            ans[v] = ans[u] - count[v] + (n - count[v]);
            dfs2(v, u, n, adj, count, ans);
        }
    }

    public static long heldKarpTsp(long[][] dist) {
        int n = dist.length;
        if (n <= 1) return 0;
        int fullMask = 1 << n;
        long inf = Long.MAX_VALUE / 4;
        long[][] dp = new long[fullMask][n];
        for (long[] row : dp) Arrays.fill(row, inf);
        dp[1][0] = 0;

        for (int mask = 1; mask < fullMask; mask++) {
            if ((mask & 1) == 0) continue;
            for (int u = 0; u < n; u++) {
                long cur = dp[mask][u];
                if (cur >= inf) continue;
                for (int v = 1; v < n; v++) {
                    if ((mask & (1 << v)) != 0) continue;
                    int nextMask = mask | (1 << v);
                    dp[nextMask][v] = Math.min(dp[nextMask][v], cur + dist[u][v]);
                }
            }
        }
        long best = inf;
        int all = fullMask - 1;
        for (int u = 1; u < n; u++) {
            best = Math.min(best, dp[all][u] + dist[u][0]);
        }
        return best;
    }

    public static long countNumbersWithDigitSum(int upper, int targetSum) {
        if (upper < 0 || targetSum < 0) return 0;
        String s = Integer.toString(upper);
        long[][][] memo = new long[s.length()][targetSum + 1][2];
        for (long[][] mat : memo) for (long[] row : mat) Arrays.fill(row, -1);
        return solveDigit(s, 0, 0, 1, targetSum, memo);
    }

    private static long solveDigit(String s, int pos, int sum, int tight, int target, long[][][] memo) {
        if (sum > target) return 0;
        if (pos == s.length()) return sum == target ? 1 : 0;
        if (memo[pos][sum][tight] != -1) return memo[pos][sum][tight];
        int limit = tight == 1 ? s.charAt(pos) - '0' : 9;
        long total = 0;
        for (int d = 0; d <= limit; d++) {
            total += solveDigit(s, pos + 1, sum + d, (tight == 1 && d == limit) ? 1 : 0, target, memo);
        }
        return memo[pos][sum][tight] = total;
    }
}
