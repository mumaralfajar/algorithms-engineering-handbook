package com.handbook.dsa.m20;

import org.junit.jupiter.api.Test;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Random;
import static org.junit.jupiter.api.Assertions.*;

final class AdvancedDpTest {
    @Test
    void matrixChainClrsExampleReturns15125() {
        assertEquals(15125, AdvancedDp.matrixChainOrder(new int[]{30, 35, 15, 5, 10, 20, 25}));
    }

    @Test
    void sumOfDistancesMatchesBfsOracle() {
        int n = 7;
        int[][] edges = {{0, 1}, {0, 2}, {2, 3}, {2, 4}, {2, 5}, {4, 6}};
        long[] actual = AdvancedDp.sumOfDistancesInTree(n, edges);
        List<List<Integer>> adj = new ArrayList<>(n);
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) { adj.get(e[0]).add(e[1]); adj.get(e[1]).add(e[0]); }

        for (int src = 0; src < n; src++) {
            int[] dist = new int[n];
            Arrays.fill(dist, -1);
            var q = new ArrayDeque<Integer>();
            dist[src] = 0;
            q.add(src);
            while (!q.isEmpty()) {
                int u = q.poll();
                for (int v : adj.get(u)) {
                    if (dist[v] == -1) { dist[v] = dist[u] + 1; q.add(v); }
                }
            }
            assertEquals(Arrays.stream(dist).sum(), actual[src]);
        }
    }

    @Test
    void heldKarpAndDigitDpMatchBruteForce() {
        var rng = new Random(202620L);
        int n = 7;
        long[][] dist = new long[n][n];
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++)
                dist[i][j] = i == j ? 0 : 5 + rng.nextInt(75);

        int[] perm = {1, 2, 3, 4, 5, 6};
        long best = minPermCost(perm, 0, dist);
        assertEquals(best, AdvancedDp.heldKarpTsp(dist));

        long bruteDigit = 0;
        for (int x = 0; x <= 5000; x++) {
            int s = 0, t = x;
            while (t > 0) { s += t % 10; t /= 10; }
            if (s == 14) bruteDigit++;
        }
        assertEquals(bruteDigit, AdvancedDp.countNumbersWithDigitSum(5000, 14));
    }

    private static long minPermCost(int[] perm, int idx, long[][] dist) {
        if (idx == perm.length) {
            long cost = dist[0][perm[0]];
            for (int i = 0; i + 1 < perm.length; i++) cost += dist[perm[i]][perm[i + 1]];
            return cost + dist[perm[perm.length - 1]][0];
        }
        long best = Long.MAX_VALUE;
        for (int i = idx; i < perm.length; i++) {
            int tmp = perm[idx]; perm[idx] = perm[i]; perm[i] = tmp;
            best = Math.min(best, minPermCost(perm, idx + 1, dist));
            tmp = perm[idx]; perm[idx] = perm[i]; perm[i] = tmp;
        }
        return best;
    }
}
