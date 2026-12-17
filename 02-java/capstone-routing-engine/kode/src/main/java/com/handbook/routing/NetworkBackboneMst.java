package com.handbook.routing;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

/**
 * Pembangun jaringan backbone minimum (Minimum Spanning Tree) berbasis Kruskal + DSU.
 */
public final class NetworkBackboneMst {
    public record BackboneEdge(int u, int v, long weight) {}

    public record MstBackboneResult(long totalWeight, List<BackboneEdge> edges, boolean connected) {}

    private NetworkBackboneMst() {}

    public static MstBackboneResult kruskal(int vertexCount, List<BackboneEdge> edges) {
        if (vertexCount < 0) throw new IllegalArgumentException("vertexCount < 0");
        if (vertexCount == 0) return new MstBackboneResult(0, List.of(), true);

        List<BackboneEdge> sorted = new ArrayList<>(edges);
        sorted.sort(Comparator.comparingLong(BackboneEdge::weight));

        int[] parent = new int[vertexCount];
        int[] rank = new int[vertexCount];
        for (int i = 0; i < vertexCount; i++) parent[i] = i;
        int components = vertexCount;

        List<BackboneEdge> chosen = new ArrayList<>(Math.max(0, vertexCount - 1));
        long total = 0;

        for (BackboneEdge e : sorted) {
            int ru = find(parent, e.u());
            int rv = find(parent, e.v());
            if (ru == rv) continue;

            if (rank[ru] < rank[rv]) {
                parent[ru] = rv;
            } else if (rank[ru] > rank[rv]) {
                parent[rv] = ru;
            } else {
                parent[rv] = ru;
                rank[ru]++;
            }
            components--;
            chosen.add(e);
            total += e.weight();
            if (chosen.size() == vertexCount - 1) break;
        }

        return new MstBackboneResult(total, chosen, components == 1);
    }

    private static int find(int[] parent, int x) {
        int root = x;
        while (parent[root] != root) root = parent[root];
        int cur = x;
        while (cur != root) {
            int next = parent[cur];
            parent[cur] = root;
            cur = next;
        }
        return root;
    }
}
