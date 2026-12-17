package com.handbook.routing;

import java.util.List;
import java.util.concurrent.ForkJoinPool;
import java.util.concurrent.RecursiveAction;

/**
 * Eksekutor batch Dijkstra paralel di atas CsrGraph menggunakan ForkJoinPool.
 */
public final class ParallelBatchRouter {
    public record RouteQuery(int source, int target) {}

    private ParallelBatchRouter() {}

    public static List<ShortestPathRouter.RouteResult> routeBatchParallel(
            CsrGraph graph, List<RouteQuery> queries, int threshold) {
        if (graph == null || queries == null) {
            throw new IllegalArgumentException("graph dan queries tidak boleh null.");
        }
        if (threshold <= 0) {
            throw new IllegalArgumentException("threshold harus > 0.");
        }
        if (queries.isEmpty()) {
            return List.of();
        }
        ShortestPathRouter.RouteResult[] results = new ShortestPathRouter.RouteResult[queries.size()];
        ForkJoinPool.commonPool().invoke(
                new BatchRouteTask(graph, queries, results, 0, queries.size(), threshold));
        return List.of(results);
    }

    private static final class BatchRouteTask extends RecursiveAction {
        private static final long serialVersionUID = 1L;
        private final transient CsrGraph graph;
        private final transient List<RouteQuery> queries;
        private final transient ShortestPathRouter.RouteResult[] results;
        private final int start;
        private final int end;
        private final int threshold;

        BatchRouteTask(
                CsrGraph graph,
                List<RouteQuery> queries,
                ShortestPathRouter.RouteResult[] results,
                int start,
                int end,
                int threshold) {
            this.graph = graph;
            this.queries = queries;
            this.results = results;
            this.start = start;
            this.end = end;
            this.threshold = threshold;
        }

        @Override
        protected void compute() {
            int len = end - start;
            if (len <= threshold) {
                for (int i = start; i < end; i++) {
                    RouteQuery q = queries.get(i);
                    results[i] = ShortestPathRouter.dijkstra(graph, q.source(), q.target());
                }
                return;
            }
            int mid = start + (len >>> 1);
            invokeAll(
                    new BatchRouteTask(graph, queries, results, start, mid, threshold),
                    new BatchRouteTask(graph, queries, results, mid, end, threshold));
        }
    }
}
