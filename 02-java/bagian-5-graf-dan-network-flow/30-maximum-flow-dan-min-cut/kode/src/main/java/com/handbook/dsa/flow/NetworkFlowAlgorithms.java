package com.handbook.dsa.flow;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public final class NetworkFlowAlgorithms {
    private NetworkFlowAlgorithms() {}

    public record MinCutResult(Set<Integer> sourceSide, long cutCapacity) {}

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

    public static final class EdmondsKarpSolver {
        private final List<List<ResidualEdge>> graph;

        public EdmondsKarpSolver(int vertexCount) {
            if (vertexCount <= 0) throw new IllegalArgumentException("vertexCount <= 0");
            graph = new ArrayList<>(vertexCount);
            for (int i = 0; i < vertexCount; i++) graph.add(new ArrayList<>());
        }

        public void addEdge(int u, int v, long capacity) {
            if (capacity < 0) throw new IllegalArgumentException("capacity < 0");
            ResidualEdge fwd = new ResidualEdge(v, graph.get(v).size(), capacity, capacity);
            ResidualEdge rev = new ResidualEdge(u, graph.get(u).size(), 0, 0);
            graph.get(u).add(fwd);
            graph.get(v).add(rev);
        }

        public long maxFlow(int source, int sink) {
            if (source == sink) return 0;
            int n = graph.size();
            int[] parentNode = new int[n];
            int[] parentEdge = new int[n];
            long totalFlow = 0;

            while (true) {
                Arrays.fill(parentNode, -1);
                ArrayDeque<Integer> queue = new ArrayDeque<>();
                parentNode[source] = source;
                queue.add(source);

                while (!queue.isEmpty() && parentNode[sink] == -1) {
                    int u = queue.poll();
                    List<ResidualEdge> list = graph.get(u);
                    for (int i = 0; i < list.size(); i++) {
                        ResidualEdge e = list.get(i);
                        if (parentNode[e.to] == -1 && e.cap > 0) {
                            parentNode[e.to] = u;
                            parentEdge[e.to] = i;
                            queue.add(e.to);
                        }
                    }
                }

                if (parentNode[sink] == -1) break;

                long push = Long.MAX_VALUE;
                for (int v = sink; v != source; v = parentNode[v]) {
                    ResidualEdge e = graph.get(parentNode[v]).get(parentEdge[v]);
                    if (e.cap < push) push = e.cap;
                }
                for (int v = sink; v != source; v = parentNode[v]) {
                    int u = parentNode[v];
                    ResidualEdge e = graph.get(u).get(parentEdge[v]);
                    e.cap -= push;
                    graph.get(v).get(e.rev).cap += push;
                }
                totalFlow += push;
            }
            return totalFlow;
        }
    }

    public static final class DinicSolver {
        private final List<List<ResidualEdge>> graph;
        private final int[] level;
        private final int[] ptr;

        public DinicSolver(int vertexCount) {
            if (vertexCount <= 0) throw new IllegalArgumentException("vertexCount <= 0");
            graph = new ArrayList<>(vertexCount);
            for (int i = 0; i < vertexCount; i++) graph.add(new ArrayList<>());
            level = new int[vertexCount];
            ptr = new int[vertexCount];
        }

        public void addEdge(int u, int v, long capacity) {
            if (capacity < 0) throw new IllegalArgumentException("capacity < 0");
            ResidualEdge fwd = new ResidualEdge(v, graph.get(v).size(), capacity, capacity);
            ResidualEdge rev = new ResidualEdge(u, graph.get(u).size(), 0, 0);
            graph.get(u).add(fwd);
            graph.get(v).add(rev);
        }

        public long maxFlow(int source, int sink) {
            if (source == sink) return 0;
            long totalFlow = 0;
            while (buildLevelGraph(source, sink)) {
                Arrays.fill(ptr, 0);
                while (true) {
                    long pushed = dfsBlocking(source, sink, Long.MAX_VALUE);
                    if (pushed == 0) break;
                    totalFlow += pushed;
                }
            }
            return totalFlow;
        }

        public MinCutResult extractMinCut(int source) {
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
            return new MinCutResult(reachable, cutCap);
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

    public static int maxBipartiteMatching(
            int leftCount, int rightCount, List<int[]> edges) {
        if (leftCount < 0 || rightCount < 0) throw new IllegalArgumentException("count < 0");
        if (leftCount == 0 || rightCount == 0 || edges.isEmpty()) return 0;

        int source = 0;
        int sink = leftCount + rightCount + 1;
        DinicSolver dinic = new DinicSolver(sink + 1);

        for (int l = 0; l < leftCount; l++) dinic.addEdge(source, 1 + l, 1);
        for (int r = 0; r < rightCount; r++) dinic.addEdge(1 + leftCount + r, sink, 1);
        for (int[] e : edges) dinic.addEdge(1 + e[0], 1 + leftCount + e[1], 1);

        return (int) dinic.maxFlow(source, sink);
    }
}
