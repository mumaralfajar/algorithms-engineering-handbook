package com.handbook.dsa.approximation;

import org.junit.jupiter.api.Test;

import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class ApproximationAlgorithmsTest {

    @Test
    void vertexCover2ApproxCoversAllEdgesWithinTwiceOptimal() {
        int n = 6;
        List<ApproximationAlgorithms.Edge> edges = List.of(
                new ApproximationAlgorithms.Edge(0, 1),
                new ApproximationAlgorithms.Edge(1, 2),
                new ApproximationAlgorithms.Edge(2, 3),
                new ApproximationAlgorithms.Edge(3, 4),
                new ApproximationAlgorithms.Edge(4, 5),
                new ApproximationAlgorithms.Edge(1, 4)
        );
        List<Integer> approx = ApproximationAlgorithms.vertexCover2Approx(n, edges);
        Set<Integer> coverSet = new HashSet<>(approx);
        for (var e : edges) {
            assertTrue(coverSet.contains(e.u()) || coverSet.contains(e.v()));
        }

        int opt = exactMinVertexCover(n, edges);
        assertTrue(approx.size() <= 2 * opt);
    }

    @Test
    void metricTsp2ApproxVisitsAllVerticesWithinTwiceOptimal() {
        double[] xs = {0, 2, 5, 6, 3, 1};
        double[] ys = {0, 4, 3, 0, -2, -1};
        int n = xs.length;
        double[][] dist = new double[n][n];
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                dist[i][j] = Math.hypot(xs[i] - xs[j], ys[i] - ys[j]);
            }
        }

        var approx = ApproximationAlgorithms.metricTsp2Approx(dist);
        assertEquals(n, approx.tour().length);
        Set<Integer> visited = new HashSet<>();
        for (int v : approx.tour()) {
            visited.add(v);
        }
        assertEquals(n, visited.size());

        double exactOpt = exactHeldKarpTsp(dist);
        assertTrue(approx.totalCost() <= 2.0 * exactOpt + 1e-9);
        assertTrue(approx.totalCost() >= exactOpt - 1e-9);
    }

    @Test
    void knapsackFptasMeetsEpsilonGuarantee() {
        List<ApproximationAlgorithms.Item> items = List.of(
                new ApproximationAlgorithms.Item(12, 24),
                new ApproximationAlgorithms.Item(7, 13),
                new ApproximationAlgorithms.Item(11, 23),
                new ApproximationAlgorithms.Item(8, 15),
                new ApproximationAlgorithms.Item(9, 16)
        );
        int capacity = 26;
        int exactOpt = exactKnapsack(items, capacity);

        for (double eps : new double[] {0.5, 0.2, 0.1}) {
            var res = ApproximationAlgorithms.knapsackFptas(items, capacity, eps);
            assertTrue(res.totalWeight() <= capacity);
            assertTrue(res.totalValue() >= (1.0 - eps) * exactOpt - 1e-9);
        }
    }

    private static int exactMinVertexCover(int n, List<ApproximationAlgorithms.Edge> edges) {
        int best = n;
        for (int mask = 0; mask < (1 << n); mask++) {
            int bits = Integer.bitCount(mask);
            if (bits >= best) continue;
            boolean ok = true;
            for (var e : edges) {
                if (((mask & (1 << e.u())) == 0) && ((mask & (1 << e.v())) == 0)) {
                    ok = false;
                    break;
                }
            }
            if (ok) best = bits;
        }
        return best;
    }

    private static double exactHeldKarpTsp(double[][] dist) {
        int n = dist.length;
        int full = 1 << n;
        double[][] dp = new double[full][n];
        for (double[] row : dp) Arrays.fill(row, Double.POSITIVE_INFINITY);
        dp[1][0] = 0.0;
        for (int mask = 1; mask < full; mask++) {
            for (int u = 0; u < n; u++) {
                if ((mask & (1 << u)) == 0 || Double.isInfinite(dp[mask][u])) continue;
                for (int v = 0; v < n; v++) {
                    if ((mask & (1 << v)) != 0) continue;
                    int next = mask | (1 << v);
                    dp[next][v] = Math.min(dp[next][v], dp[mask][u] + dist[u][v]);
                }
            }
        }
        double best = Double.POSITIVE_INFINITY;
        for (int u = 1; u < n; u++) {
            best = Math.min(best, dp[full - 1][u] + dist[u][0]);
        }
        return best;
    }

    private static int exactKnapsack(List<ApproximationAlgorithms.Item> items, int cap) {
        int[] dp = new int[cap + 1];
        for (var item : items) {
            for (int w = cap; w >= item.weight(); w--) {
                dp[w] = Math.max(dp[w], dp[w - item.weight()] + item.value());
            }
        }
        return dp[cap];
    }
}
