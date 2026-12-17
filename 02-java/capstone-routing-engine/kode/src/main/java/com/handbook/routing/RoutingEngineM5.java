package com.handbook.routing;

import java.util.List;

/**
 * Fasad final Capstone Mini Network & Routing Engine Milestone M5:
 * menggabungkan RoutingEngineM4 dengan MetricTspApproximator (2-Approx + 2-Opt),
 * ParallelBatchRouter (ForkJoinPool), dan runner micro-benchmark anti-DCE.
 */
public final class RoutingEngineM5 {
    public record BenchmarkSummary(
            int queryCount, long elapsedNanos, double queriesPerSecond, long checksum) {}

    private final CsrGraph graph;
    private final RoutingEngineM4 m4;

    public RoutingEngineM5(
            CsrGraph graph, double[] xs, double[] ys, double minSpeedFactor) {
        this.graph = graph;
        this.m4 = new RoutingEngineM4(graph, xs, ys, minSpeedFactor);
    }

    public RoutingEngineM4 coreM4() {
        return m4;
    }

    public MetricTspApproximator.TspTourResult planDeliveryTour2ApproxAnd2Opt(double[][] dist) {
        var approx = MetricTspApproximator.solve2Approx(dist);
        return MetricTspApproximator.improveWith2Opt(approx.tour(), dist);
    }

    public List<ShortestPathRouter.RouteResult> routeBatchParallel(
            List<ParallelBatchRouter.RouteQuery> queries, int threshold) {
        return ParallelBatchRouter.routeBatchParallel(graph, queries, threshold);
    }

    /**
     * Menjalankan warm-up dan pengukuran throughput batch routing dengan checksum anti-DCE.
     */
    public BenchmarkSummary runRoutingMicroBenchmark(
            List<ParallelBatchRouter.RouteQuery> queries,
            int warmupRounds,
            int measuredRounds,
            int threshold) {
        if (warmupRounds < 0 || measuredRounds <= 0) {
            throw new IllegalArgumentException("warmupRounds >= 0 dan measuredRounds > 0 wajib dipenuhi.");
        }
        long checksum = 0L;
        for (int w = 0; w < warmupRounds; w++) {
            for (var r : routeBatchParallel(queries, threshold)) {
                checksum += r.totalDistance();
            }
        }

        long t0 = System.nanoTime();
        for (int m = 0; m < measuredRounds; m++) {
            for (var r : routeBatchParallel(queries, threshold)) {
                checksum += r.totalDistance();
            }
        }
        long elapsedNanos = Math.max(1L, System.nanoTime() - t0);
        int totalQueries = queries.size() * measuredRounds;
        double qps = (totalQueries * 1_000_000_000.0) / elapsedNanos;
        return new BenchmarkSummary(totalQueries, elapsedNanos, qps, checksum);
    }

    public void assertInvariants() {
        m4.assertInvariants();
    }
}
