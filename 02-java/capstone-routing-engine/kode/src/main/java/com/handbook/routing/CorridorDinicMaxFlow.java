package com.handbook.routing;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Dinic Maximum Flow untuk menghitung throughput maksimum koridor jaringan
 * sekaligus mengekstrak Minimum Cut (bottleneck koridor).
 */
public final class CorridorDinicMaxFlow {
    public record MinCutSummary(Set<Integer> sourceSide, long cutCapacity) {}

    private static final class ResidualEdge {
        final int to;
        final int rev;
        long cap;
        final long originalCap;

        ResidualEdge(int to, int rev, long cap, long originalCap) {
            this.to = to;
            this.rev = rev;
            this.cap = cap;
            this.originalCap = originalCap;
        }
    }

    private final List<List<ResidualEdge>> graph;
    private final int[] level;
    private final int[] ptr;

    public CorridorDinicMaxFlow(int vertexCount) {
        if (vertexCount <= 0) throw new IllegalArgumentException("vertexCount <= 0");
        this.graph = new ArrayList<>(vertexCount);
        for (int i = 0; i < vertexCount; i++) this.graph.add(new ArrayList<>());
        this.level = new int[vertexCount];
        this.ptr = new int[vertexCount];
    }

    public void addCorridor(int u, int v, long capacity) {
        if (capacity < 0) throw new IllegalArgumentException("capacity < 0");
        ResidualEdge fwd = new ResidualEdge(v, graph.get(v).size(), capacity, capacity);
        ResidualEdge rev = new ResidualEdge(u, graph.get(u).size(), 0, 0);
        graph.get(u).add(fwd);
        graph.get(v).add(rev);
    }

    public long maxThroughput(int source, int sink) {
        if (source == sink) return 0;
        long total = 0;
        while (buildLevelGraph(source, sink)) {
            Arrays.fill(ptr, 0);
            while (true) {
                long pushed = dfsBlocking(source, sink, Long.MAX_VALUE);
                if (pushed == 0) break;
                total += pushed;
            }
        }
        return total;
    }

    public MinCutSummary extractMinCut(int source) {
        Set<Integer> reachable = new HashSet<>();
        ArrayDeque<Integer> queue = new ArrayDeque<>();
        reachable.add(source);
        queue.add(source);

        while (!queue.isEmpty()) {
            int u = queue.poll();
            for (ResidualEdge e : graph.get(u)) {
                if (e.cap > 0 && reachable.add(e.to)) {
                    queue.add(e.to);
                }
            }
        }

        long cutCap = 0;
        for (int u : reachable) {
            for (ResidualEdge e : graph.get(u)) {
                if (e.originalCap > 0 && !reachable.contains(e.to)) {
                    cutCap += e.originalCap;
                }
            }
        }
        return new MinCutSummary(reachable, cutCap);
    }

    private boolean buildLevelGraph(int source, int sink) {
        Arrays.fill(level, -1);
        level[source] = 0;
        ArrayDeque<Integer> queue = new ArrayDeque<>();
        queue.add(source);

        while (!queue.isEmpty()) {
            int u = queue.poll();
            for (ResidualEdge e : graph.get(u)) {
                if (e.cap > 0 && level[e.to] == -1) {
                    level[e.to] = level[u] + 1;
                    queue.add(e.to);
                }
            }
        }
        return level[sink] != -1;
    }

    private long dfsBlocking(int u, int sink, long pushed) {
        if (pushed == 0 || u == sink) return pushed;
        List<ResidualEdge> list = graph.get(u);
        for (; ptr[u] < list.size(); ptr[u]++) {
            ResidualEdge e = list.get(ptr[u]);
            if (level[e.to] != level[u] + 1 || e.cap == 0) continue;

            long tr = dfsBlocking(e.to, sink, Math.min(pushed, e.cap));
            if (tr == 0) continue;

            e.cap -= tr;
            graph.get(e.to).get(e.rev).cap += tr;
            return tr;
        }
        return 0;
    }
}
