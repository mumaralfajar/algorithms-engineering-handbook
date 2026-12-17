package com.handbook.dsa.m19;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

public final class DpBasics {
    private DpBasics() {}

    public record KnapsackResult(int maxValue, List<Integer> chosenIndices) {}

    public static String lcsWithReconstruction(String a, String b) {
        int m = a.length(), n = b.length();
        int[][] dp = new int[m + 1][n + 1];
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                dp[i][j] = a.charAt(i - 1) == b.charAt(j - 1)
                        ? dp[i - 1][j - 1] + 1
                        : Math.max(dp[i - 1][j], dp[i][j - 1]);
            }
        }
        var sb = new StringBuilder(dp[m][n]);
        int x = m, y = n;
        while (x > 0 && y > 0) {
            if (a.charAt(x - 1) == b.charAt(y - 1)) {
                sb.append(a.charAt(x - 1));
                x--;
                y--;
            } else if (dp[x - 1][y] >= dp[x][y - 1]) {
                x--;
            } else {
                y--;
            }
        }
        return sb.reverse().toString();
    }

    public static KnapsackResult knapsack01WithItems(int[] weights, int[] values, int capacity) {
        if (weights.length != values.length) throw new IllegalArgumentException("Length mismatch");
        if (capacity < 0) throw new IllegalArgumentException("capacity < 0");
        int n = weights.length;
        int[][] dp = new int[n + 1][capacity + 1];
        for (int i = 1; i <= n; i++) {
            int w = weights[i - 1], v = values[i - 1];
            for (int cap = 0; cap <= capacity; cap++) {
                int best = dp[i - 1][cap];
                if (w <= cap) best = Math.max(best, dp[i - 1][cap - w] + v);
                dp[i][cap] = best;
            }
        }
        List<Integer> chosen = new ArrayList<>();
        int rem = capacity;
        for (int i = n; i >= 1; i--) {
            if (dp[i][rem] != dp[i - 1][rem]) {
                chosen.add(i - 1);
                rem -= weights[i - 1];
            }
        }
        Collections.reverse(chosen);
        return new KnapsackResult(dp[n][capacity], chosen);
    }

    public static int knapsack01Memoized(int[] weights, int[] values, int capacity) {
        int[][] memo = new int[weights.length][capacity + 1];
        for (int[] row : memo) Arrays.fill(row, -1);
        return solveMemo(weights, values, 0, capacity, memo);
    }

    private static int solveMemo(int[] w, int[] v, int idx, int rem, int[][] memo) {
        if (idx == w.length || rem == 0) return 0;
        if (memo[idx][rem] != -1) return memo[idx][rem];
        int best = solveMemo(w, v, idx + 1, rem, memo);
        if (w[idx] <= rem) {
            best = Math.max(best, v[idx] + solveMemo(w, v, idx + 1, rem - w[idx], memo));
        }
        return memo[idx][rem] = best;
    }

    public static int editDistance(String a, String b) {
        int m = a.length(), n = b.length();
        int[] prev = new int[n + 1];
        int[] curr = new int[n + 1];
        for (int j = 0; j <= n; j++) prev[j] = j;
        for (int i = 1; i <= m; i++) {
            curr[0] = i;
            for (int j = 1; j <= n; j++) {
                int cost = a.charAt(i - 1) == b.charAt(j - 1) ? 0 : 1;
                curr[j] = Math.min(Math.min(prev[j] + 1, curr[j - 1] + 1), prev[j - 1] + cost);
            }
            int[] tmp = prev;
            prev = curr;
            curr = tmp;
        }
        return prev[n];
    }
}
