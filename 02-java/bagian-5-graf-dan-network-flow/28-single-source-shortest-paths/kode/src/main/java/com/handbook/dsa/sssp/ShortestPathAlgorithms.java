package com.handbook.dsa.sssp;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.PriorityQueue;

public final class ShortestPathAlgorithms {
    private ShortestPathAlgorithms() {}

    public static final long UNREACHABLE = Long.MAX_VALUE / 4;

    public record DirectedWeightedEdge(int u, int v, long weight) {}

    public record BellmanFordResult(long[] distances, boolean hasNegativeCycle) {}

    public record GridPos(int r, int c) {}

    public record AStarResult(int distance, int expandedNodes, List<GridPos> path) {}

    private record DijkstraEntry(int node, long dist) {}

    private record AStarEntry(int id, int f, int h) {}

    public static long[] dijkstra(int n, List<DirectedWeightedEdge> edges, int source) {
        if (n <= 0) throw new IllegalArgumentException("n <= 0");
        if (source < 0 || source >= n) throw new IllegalArgumentException("source out of range");

        List<List<DirectedWeightedEdge>> adj = new ArrayList<>(n);
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (DirectedWeightedEdge e : edges) {
            if (e.weight() < 0) {
                throw new IllegalArgumentException("Dijkstra melarang bobot negatif: " + e.weight());
            }
            adj.get(e.u()).add(e);
        }

        long[] dist = new long[n];
        Arrays.fill(dist, UNREACHABLE);
        dist[source] = 0;

        PriorityQueue<DijkstraEntry> pq =
                new PriorityQueue<>(Comparator.comparingLong(DijkstraEntry::dist));
        pq.add(new DijkstraEntry(source, 0));

        while (!pq.isEmpty()) {
            DijkstraEntry top = pq.poll();
            if (top.dist() > dist[top.node()]) continue;

            for (DirectedWeightedEdge e : adj.get(top.node())) {
                long cand = top.dist() + e.weight();
                if (cand < dist[e.v()]) {
                    dist[e.v()] = cand;
                    pq.add(new DijkstraEntry(e.v(), cand));
                }
            }
        }
        return dist;
    }

    public static BellmanFordResult bellmanFord(
            int n, List<DirectedWeightedEdge> edges, int source) {
        if (n <= 0) throw new IllegalArgumentException("n <= 0");
        if (source < 0 || source >= n) throw new IllegalArgumentException("source out of range");

        long[] dist = new long[n];
        Arrays.fill(dist, UNREACHABLE);
        dist[source] = 0;

        for (int iter = 0; iter < n - 1; iter++) {
            boolean changed = false;
            for (DirectedWeightedEdge e : edges) {
                if (dist[e.u()] < UNREACHABLE && dist[e.u()] + e.weight() < dist[e.v()]) {
                    dist[e.v()] = dist[e.u()] + e.weight();
                    changed = true;
                }
            }
            if (!changed) break;
        }

        boolean hasNegCycle = false;
        for (DirectedWeightedEdge e : edges) {
            if (dist[e.u()] < UNREACHABLE && dist[e.u()] + e.weight() < dist[e.v()]) {
                hasNegCycle = true;
                break;
            }
        }

        return new BellmanFordResult(dist, hasNegCycle);
    }

    public static AStarResult aStarGrid(
            boolean[][] blocked, int startR, int startC, int goalR, int goalC) {
        int rows = blocked.length;
        int cols = blocked[0].length;
        if (blocked[startR][startC] || blocked[goalR][goalC]) {
            return new AStarResult(-1, 0, List.of());
        }

        int total = rows * cols;
        int[] gScore = new int[total];
        int[] parent = new int[total];
        boolean[] closed = new boolean[total];
        Arrays.fill(gScore, Integer.MAX_VALUE);
        Arrays.fill(parent, -1);

        int startId = startR * cols + startC;
        int goalId = goalR * cols + goalC;
        gScore[startId] = 0;

        PriorityQueue<AStarEntry> pq = new PriorityQueue<>(
                Comparator.comparingInt(AStarEntry::f).thenComparingInt(AStarEntry::h));
        int h0 = Math.abs(startR - goalR) + Math.abs(startC - goalC);
        pq.add(new AStarEntry(startId, h0, h0));

        int expanded = 0;
        int[] dr = {-1, 1, 0, 0};
        int[] dc = {0, 0, -1, 1};

        while (!pq.isEmpty()) {
            AStarEntry top = pq.poll();
            int cur = top.id();
            if (closed[cur]) continue;
            closed[cur] = true;
            expanded++;

            if (cur == goalId) {
                List<GridPos> rev = new ArrayList<>();
                for (int p = goalId; p != -1; p = parent[p]) {
                    rev.add(new GridPos(p / cols, p % cols));
                }
                List<GridPos> path = new ArrayList<>(rev.size());
                for (int i = rev.size() - 1; i >= 0; i--) {
                    path.add(rev.get(i));
                }
                return new AStarResult(gScore[goalId], expanded, path);
            }

            int r = cur / cols;
            int c = cur % cols;
            int nextG = gScore[cur] + 1;

            for (int k = 0; k < 4; k++) {
                int nr = r + dr[k];
                int nc = c + dc[k];
                if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || blocked[nr][nc]) continue;
                int nid = nr * cols + nc;
                if (closed[nid] || nextG >= gScore[nid]) continue;

                gScore[nid] = nextG;
                parent[nid] = cur;
                int h = Math.abs(nr - goalR) + Math.abs(nc - goalC);
                pq.add(new AStarEntry(nid, nextG + h, h));
            }
        }

        return new AStarResult(-1, expanded, List.of());
    }
}
