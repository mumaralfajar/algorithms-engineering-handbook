package com.handbook.dsa.apsp;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.PriorityQueue;

public final class AllPairsAlgorithms {
    private AllPairsAlgorithms() {}

    public static final long UNREACHABLE = Long.MAX_VALUE / 4;

    public record DirectedEdge(int u, int v, long weight) {}

    public record FloydWarshallResult(long[][] distances, int[][] next, boolean hasNegativeCycle) {
        public int[] reconstructPath(int u, int v) {
            if (hasNegativeCycle) {
                throw new IllegalStateException("Tidak dapat merekonstruksi jalur saat ada siklus negatif.");
            }
            if (next[u][v] == -1) {
                return new int[0];
            }
            List<Integer> path = new ArrayList<>();
            path.add(u);
            int cur = u;
            while (cur != v) {
                cur = next[cur][v];
                if (cur == -1) return new int[0];
                path.add(cur);
            }
            int[] arr = new int[path.size()];
            for (int i = 0; i < path.size(); i++) arr[i] = path.get(i);
            return arr;
        }
    }

    public record JohnsonResult(long[][] distances, boolean hasNegativeCycle) {}

    private record DijkstraEntry(int node, long dist) {}

    public static FloydWarshallResult floydWarshall(int n, List<DirectedEdge> edges) {
        if (n <= 0) throw new IllegalArgumentException("n <= 0");
        long[][] dist = new long[n][n];
        int[][] next = new int[n][n];

        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                dist[i][j] = i == j ? 0 : UNREACHABLE;
                next[i][j] = i == j ? i : -1;
            }
        }

        for (DirectedEdge e : edges) {
            if (e.weight() < dist[e.u()][e.v()]) {
                dist[e.u()][e.v()] = e.weight();
                next[e.u()][e.v()] = e.v();
            }
        }

        for (int k = 0; k < n; k++) {
            for (int i = 0; i < n; i++) {
                if (dist[i][k] >= UNREACHABLE) continue;
                for (int j = 0; j < n; j++) {
                    if (dist[k][j] >= UNREACHABLE) continue;
                    long cand = dist[i][k] + dist[k][j];
                    if (cand < dist[i][j]) {
                        dist[i][j] = cand;
                        next[i][j] = next[i][k];
                    }
                }
            }
        }

        boolean hasNegCycle = false;
        for (int i = 0; i < n; i++) {
            if (dist[i][i] < 0) {
                hasNegCycle = true;
                break;
            }
        }
        return new FloydWarshallResult(dist, next, hasNegCycle);
    }

    public static JohnsonResult johnsonAllPairs(int n, List<DirectedEdge> edges) {
        if (n <= 0) throw new IllegalArgumentException("n <= 0");

        long[] h = new long[n + 1];
        Arrays.fill(h, UNREACHABLE);
        h[n] = 0;

        List<DirectedEdge> bfEdges = new ArrayList<>(edges.size() + n);
        bfEdges.addAll(edges);
        for (int v = 0; v < n; v++) {
            bfEdges.add(new DirectedEdge(n, v, 0));
        }

        for (int iter = 0; iter < n; iter++) {
            boolean changed = false;
            for (DirectedEdge e : bfEdges) {
                if (h[e.u()] < UNREACHABLE && h[e.u()] + e.weight() < h[e.v()]) {
                    h[e.v()] = h[e.u()] + e.weight();
                    changed = true;
                }
            }
            if (!changed) break;
        }

        for (DirectedEdge e : bfEdges) {
            if (h[e.u()] < UNREACHABLE && h[e.u()] + e.weight() < h[e.v()]) {
                return new JohnsonResult(new long[0][0], true);
            }
        }

        List<List<DirectedEdge>> adj = new ArrayList<>(n);
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (DirectedEdge e : edges) {
            long reweighted = e.weight() + h[e.u()] - h[e.v()];
            adj.get(e.u()).add(new DirectedEdge(e.u(), e.v(), reweighted));
        }

        long[][] distMatrix = new long[n][n];
        long[] d = new long[n];
        PriorityQueue<DijkstraEntry> pq =
                new PriorityQueue<>(Comparator.comparingLong(DijkstraEntry::dist));

        for (int src = 0; src < n; src++) {
            Arrays.fill(d, UNREACHABLE);
            d[src] = 0;
            pq.clear();
            pq.add(new DijkstraEntry(src, 0));

            while (!pq.isEmpty()) {
                DijkstraEntry top = pq.poll();
                if (top.dist() > d[top.node()]) continue;
                for (DirectedEdge e : adj.get(top.node())) {
                    long cand = top.dist() + e.weight();
                    if (cand < d[e.v()]) {
                        d[e.v()] = cand;
                        pq.add(new DijkstraEntry(e.v(), cand));
                    }
                }
            }

            for (int dst = 0; dst < n; dst++) {
                distMatrix[src][dst] = d[dst] >= UNREACHABLE
                        ? UNREACHABLE
                        : d[dst] - h[src] + h[dst];
            }
        }

        return new JohnsonResult(distMatrix, false);
    }
}
