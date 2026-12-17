package com.handbook.dsa.mst;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.PriorityQueue;

public final class MstDsuAlgorithms {
    private MstDsuAlgorithms() {}

    public record WeightedEdge(int u, int v, long weight) {}

    public record MstResult(long totalWeight, List<WeightedEdge> edges, boolean connected) {}

    private record PrimEntry(int node, int parent, long weight) {}

    /**
     * Disjoint Set Union (Union-Find) dengan Union by Rank & Path Compression iteratif O(alpha(n)).
     */
    public static final class DisjointSetUnion {
        private final int[] parent;
        private final int[] rank;
        private int componentCount;

        public DisjointSetUnion(int count) {
            if (count < 0) throw new IllegalArgumentException("count < 0");
            this.parent = new int[count];
            this.rank = new int[count];
            for (int i = 0; i < count; i++) parent[i] = i;
            this.componentCount = count;
        }

        public int componentCount() {
            return componentCount;
        }

        public int find(int x) {
            if (x < 0 || x >= parent.length) {
                throw new IllegalArgumentException("x out of range: " + x);
            }
            int root = x;
            while (parent[root] != root) {
                root = parent[root];
            }
            int cur = x;
            while (cur != root) {
                int next = parent[cur];
                parent[cur] = root;
                cur = next;
            }
            return root;
        }

        public boolean union(int a, int b) {
            int ra = find(a);
            int rb = find(b);
            if (ra == rb) return false;

            if (rank[ra] < rank[rb]) {
                parent[ra] = rb;
            } else if (rank[ra] > rank[rb]) {
                parent[rb] = ra;
            } else {
                parent[rb] = ra;
                rank[ra]++;
            }
            componentCount--;
            return true;
        }

        public void assertInvariants() {
            int roots = 0;
            for (int i = 0; i < parent.length; i++) {
                if (parent[i] < 0 || parent[i] >= parent.length) {
                    throw new IllegalStateException("Parent out of range at " + i);
                }
                if (parent[i] == i) {
                    roots++;
                } else if (rank[parent[i]] < rank[i]) {
                    throw new IllegalStateException("Rank invariant violated at " + i);
                }
            }
            if (roots != componentCount) {
                throw new IllegalStateException("Root count != componentCount");
            }
        }
    }

    public static MstResult kruskalMst(int n, List<WeightedEdge> edges) {
        if (n < 0) throw new IllegalArgumentException("n < 0");
        if (n == 0) return new MstResult(0, List.of(), true);

        List<WeightedEdge> sorted = new ArrayList<>(edges);
        sorted.sort(Comparator.comparingLong(WeightedEdge::weight));

        DisjointSetUnion dsu = new DisjointSetUnion(n);
        List<WeightedEdge> chosen = new ArrayList<>(Math.max(0, n - 1));
        long total = 0;

        for (WeightedEdge e : sorted) {
            if (dsu.union(e.u(), e.v())) {
                chosen.add(e);
                total += e.weight();
                if (chosen.size() == n - 1) break;
            }
        }

        dsu.assertInvariants();
        return new MstResult(total, chosen, dsu.componentCount() == 1);
    }

    public static MstResult primMst(int n, List<WeightedEdge> edges) {
        if (n < 0) throw new IllegalArgumentException("n < 0");
        if (n == 0) return new MstResult(0, List.of(), true);

        List<List<WeightedEdge>> adj = new ArrayList<>(n);
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (WeightedEdge e : edges) {
            if (e.u() == e.v()) continue;
            adj.get(e.u()).add(e);
            adj.get(e.v()).add(new WeightedEdge(e.v(), e.u(), e.weight()));
        }

        boolean[] inMst = new boolean[n];
        PriorityQueue<PrimEntry> pq = new PriorityQueue<>(Comparator.comparingLong(PrimEntry::weight));
        inMst[0] = true;
        int visited = 1;
        for (WeightedEdge e : adj.get(0)) {
            pq.add(new PrimEntry(e.v(), 0, e.weight()));
        }

        List<WeightedEdge> chosen = new ArrayList<>(Math.max(0, n - 1));
        long total = 0;

        while (!pq.isEmpty() && visited < n) {
            PrimEntry top = pq.poll();
            if (inMst[top.node()]) continue;

            inMst[top.node()] = true;
            visited++;
            total += top.weight();
            chosen.add(new WeightedEdge(top.parent(), top.node(), top.weight()));

            for (WeightedEdge next : adj.get(top.node())) {
                if (!inMst[next.v()]) {
                    pq.add(new PrimEntry(next.v(), top.node(), next.weight()));
                }
            }
        }

        return new MstResult(total, chosen, visited == n);
    }
}
