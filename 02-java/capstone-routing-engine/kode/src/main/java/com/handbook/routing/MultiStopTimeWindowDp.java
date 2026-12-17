package com.handbook.routing;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

/**
 * Bitmask DP eksak O(n^2 2^n) untuk rute multi-stop berbatas jendela waktu
 * (earliest[i], latest[i], serviceTime[i]) dari depot 0 kembali ke depot 0.
 */
public final class MultiStopTimeWindowDp {
    private MultiStopTimeWindowDp() {}

    public record RoutePlan(boolean feasible, long finishTime, List<Integer> order) {}

    public static RoutePlan solve(
            long[][] travelTime, long[] earliest, long[] latest, long[] serviceTime) {
        int n = travelTime.length;
        if (n <= 1) return new RoutePlan(true, 0, List.of(0));
        int fullMask = 1 << n;
        long inf = Long.MAX_VALUE / 4;

        long[][] dp = new long[fullMask][n];
        int[][] parent = new int[fullMask][n];
        for (long[] row : dp) Arrays.fill(row, inf);
        for (int[] row : parent) Arrays.fill(row, -1);

        long depotStart = Math.max(0L, earliest[0]);
        if (depotStart > latest[0]) return new RoutePlan(false, inf, List.of());
        dp[1][0] = depotStart + serviceTime[0];

        for (int mask = 1; mask < fullMask; mask++) {
            if ((mask & 1) == 0) continue;
            for (int u = 0; u < n; u++) {
                long departU = dp[mask][u];
                if (departU >= inf) continue;
                for (int v = 1; v < n; v++) {
                    if ((mask & (1 << v)) != 0) continue;
                    long arrival = departU + travelTime[u][v];
                    long startV = Math.max(arrival, earliest[v]);
                    if (startV > latest[v]) continue;
                    long departV = startV + serviceTime[v];
                    int nextMask = mask | (1 << v);
                    if (departV < dp[nextMask][v]) {
                        dp[nextMask][v] = departV;
                        parent[nextMask][v] = u;
                    }
                }
            }
        }

        int all = fullMask - 1;
        long bestFinish = inf;
        int lastNode = -1;
        for (int u = 1; u < n; u++) {
            if (dp[all][u] >= inf) continue;
            long finish = dp[all][u] + travelTime[u][0];
            if (finish < bestFinish) {
                bestFinish = finish;
                lastNode = u;
            }
        }
        if (lastNode == -1) return new RoutePlan(false, inf, List.of());

        List<Integer> order = new ArrayList<>(n + 1);
        order.add(0);
        int curMask = all;
        int cur = lastNode;
        while (cur != -1) {
            order.add(cur);
            int prev = parent[curMask][cur];
            curMask ^= (1 << cur);
            cur = prev;
        }
        Collections.reverse(order);
        return new RoutePlan(true, bestFinish, order);
    }
}
