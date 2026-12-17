package com.handbook.routing;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/**
 * Router lintasan terpendek berbasis CsrGraph dan IndexedBinaryHeap:
 * mendukung Dijkstra dan A* dengan heuristik jarak Euclidean terukur.
 */
public final class ShortestPathRouter {
    public record RouteResult(long totalDistance, int[] path, int expandedNodes) {}

    private ShortestPathRouter() {}

    public static RouteResult dijkstra(CsrGraph graph, int source, int target) {
        int n = graph.vertexCount();
        validateEndpoints(n, source, target);

        long[] dist = new long[n];
        int[] parent = new int[n];
        boolean[] settled = new boolean[n];
        Arrays.fill(dist, Long.MAX_VALUE);
        Arrays.fill(parent, -1);

        IndexedBinaryHeap heap = new IndexedBinaryHeap(n);
        dist[source] = 0;
        heap.pushOrDecrease(source, 0);
        int expanded = 0;

        while (!heap.isEmpty()) {
            int u = heap.popMinVertex();
            if (settled[u]) continue;
            settled[u] = true;
            expanded++;

            if (u == target) {
                return new RouteResult(dist[target], reconstruct(parent, target), expanded);
            }

            long du = dist[u];
            int start = graph.edgeStart(u);
            int end = graph.edgeEnd(u);
            for (int idx = start; idx < end; idx++) {
                int v = graph.targetAt(idx);
                if (settled[v]) continue;
                long cand = du + graph.weightAt(idx);
                if (cand < dist[v]) {
                    dist[v] = cand;
                    parent[v] = u;
                    heap.pushOrDecrease(v, cand);
                }
            }
        }

        return new RouteResult(-1, new int[0], expanded);
    }

    /**
     * A* Search dengan heuristik Euclidean: h(u) = floor(hypot(dx, dy) / minSpeedFactor).
     * Dijamin admissible bila setiap edge (u, v) memiliki weight >= euclidean(u, v) / minSpeedFactor.
     */
    public static RouteResult aStarEuclidean(
            CsrGraph graph,
            double[] xs,
            double[] ys,
            double minSpeedFactor,
            int source,
            int target) {
        int n = graph.vertexCount();
        validateEndpoints(n, source, target);
        if (xs.length != n || ys.length != n) {
            throw new IllegalArgumentException("Panjang koordinat harus sama dengan vertexCount.");
        }
        if (minSpeedFactor <= 0.0) {
            throw new IllegalArgumentException("minSpeedFactor harus > 0.");
        }

        long[] gScore = new long[n];
        int[] parent = new int[n];
        boolean[] closed = new boolean[n];
        Arrays.fill(gScore, Long.MAX_VALUE);
        Arrays.fill(parent, -1);

        IndexedBinaryHeap heap = new IndexedBinaryHeap(n);
        gScore[source] = 0;
        heap.pushOrDecrease(source, heuristic(xs, ys, minSpeedFactor, source, target));
        int expanded = 0;

        while (!heap.isEmpty()) {
            int u = heap.popMinVertex();
            if (closed[u]) continue;
            closed[u] = true;
            expanded++;

            if (u == target) {
                return new RouteResult(gScore[target], reconstruct(parent, target), expanded);
            }

            long gu = gScore[u];
            int start = graph.edgeStart(u);
            int end = graph.edgeEnd(u);
            for (int idx = start; idx < end; idx++) {
                int v = graph.targetAt(idx);
                if (closed[v]) continue;
                long candG = gu + graph.weightAt(idx);
                if (candG < gScore[v]) {
                    gScore[v] = candG;
                    parent[v] = u;
                    long fScore = candG + heuristic(xs, ys, minSpeedFactor, v, target);
                    heap.pushOrDecrease(v, fScore);
                }
            }
        }

        return new RouteResult(-1, new int[0], expanded);
    }

    private static long heuristic(
            double[] xs, double[] ys, double minSpeedFactor, int u, int target) {
        double dist = Math.hypot(xs[u] - xs[target], ys[u] - ys[target]);
        return (long) Math.floor(dist / minSpeedFactor);
    }

    private static int[] reconstruct(int[] parent, int target) {
        List<Integer> rev = new ArrayList<>();
        for (int cur = target; cur != -1; cur = parent[cur]) {
            rev.add(cur);
        }
        int[] path = new int[rev.size()];
        for (int i = 0; i < rev.size(); i++) {
            path[i] = rev.get(rev.size() - 1 - i);
        }
        return path;
    }

    private static void validateEndpoints(int n, int source, int target) {
        if (source < 0 || source >= n || target < 0 || target >= n) {
            throw new IllegalArgumentException("source atau target di luar batas.");
        }
    }
}
