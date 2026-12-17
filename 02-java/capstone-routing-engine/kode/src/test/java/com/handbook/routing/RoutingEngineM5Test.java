package com.handbook.routing;

import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class RoutingEngineM5Test {

    @Test
    void metricTsp2ApproxAnd2OptMeetsApproximationAndImprovesTour() {
        double[] xs = {0, 1, 5, 6, 4, 2, 0.5, 3};
        double[] ys = {0, 4, 5, 1, -2, -3, 2, 1.5};
        int n = xs.length;
        double[][] dist = new double[n][n];
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                dist[i][j] = Math.hypot(xs[i] - xs[j], ys[i] - ys[j]);
            }
        }

        double exactOpt = exactHeldKarpTsp(dist);
        var approx = MetricTspApproximator.solve2Approx(dist);
        var improved = MetricTspApproximator.improveWith2Opt(approx.tour(), dist);

        assertTrue(approx.totalCost() <= 2.0 * exactOpt + 1e-6);
        assertTrue(improved.totalCost() <= approx.totalCost() + 1e-9);
        assertTrue(improved.totalCost() >= exactOpt - 1e-6);

        Set<Integer> visited = new HashSet<>();
        for (int v : improved.tour()) {
            visited.add(v);
        }
        assertEquals(n, visited.size());
    }

    @Test
    void parallelBatchRouterMatchesSequentialDijkstraAndRunsBenchmark() {
        int n = 30;
        List<CsrGraph.DirectedEdge> edges = new ArrayList<>();
        double[] xs = new double[n];
        double[] ys = new double[n];
        for (int i = 0; i < n; i++) {
            xs[i] = (i % 6) * 10.0;
            ys[i] = (i / 6) * 10.0;
            if (i + 1 < n) {
                edges.add(new CsrGraph.DirectedEdge(i, i + 1, 10 + (i % 5)));
                edges.add(new CsrGraph.DirectedEdge(i + 1, i, 10 + (i % 5)));
            }
            if (i + 6 < n) {
                edges.add(new CsrGraph.DirectedEdge(i, i + 6, 12));
                edges.add(new CsrGraph.DirectedEdge(i + 6, i, 12));
            }
        }

        CsrGraph graph = CsrGraph.build(n, edges);
        RoutingEngineM5 engine = new RoutingEngineM5(graph, xs, ys, 1.0);
        engine.assertInvariants();

        List<ParallelBatchRouter.RouteQuery> queries = new ArrayList<>();
        for (int i = 0; i < 60; i++) {
            queries.add(new ParallelBatchRouter.RouteQuery(i % n, (i * 7 + 3) % n));
        }

        List<ShortestPathRouter.RouteResult> parallelResults =
                engine.routeBatchParallel(queries, 8);
        assertEquals(queries.size(), parallelResults.size());
        for (int i = 0; i < queries.size(); i++) {
            var q = queries.get(i);
            var expected = ShortestPathRouter.dijkstra(graph, q.source(), q.target());
            var actual = parallelResults.get(i);
            assertEquals(expected.totalDistance(), actual.totalDistance());
            assertArrayEquals(expected.path(), actual.path());
        }

        var bench = engine.runRoutingMicroBenchmark(queries, 2, 4, 8);
        assertEquals(queries.size() * 4, bench.queryCount());
        assertTrue(bench.elapsedNanos() > 0L);
        assertTrue(bench.queriesPerSecond() > 0.0);
        assertTrue(bench.checksum() > 0L);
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
}
