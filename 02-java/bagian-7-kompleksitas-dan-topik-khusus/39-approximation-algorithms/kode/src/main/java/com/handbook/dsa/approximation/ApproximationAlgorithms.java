package com.handbook.dsa.approximation;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/**
 * Algoritma aproksimasi dengan jaminan rasio matematis:
 * 1. Vertex Cover 2-Approximation
 * 2. Metric TSP 2-Approximation (Prim MST + Preorder DFS)
 * 3. 0/1 Knapsack FPTAS (1 - epsilon)
 */
public final class ApproximationAlgorithms {
    public record Edge(int u, int v) {}

    public record Item(int weight, int value) {}

    public record TspResult(int[] tour, double totalCost) {}

    public record KnapsackResult(int totalValue, int totalWeight) {}

    private ApproximationAlgorithms() {}

    /**
     * 2-Approximation Vertex Cover melalui maximal matching greedy.
     */
    public static List<Integer> vertexCover2Approx(int vertexCount, List<Edge> edges) {
        if (vertexCount < 0) {
            throw new IllegalArgumentException("vertexCount tidak boleh negatif.");
        }
        boolean[] covered = new boolean[vertexCount];
        List<Integer> cover = new ArrayList<>();
        for (Edge e : edges) {
            if (e.u() < 0 || e.u() >= vertexCount || e.v() < 0 || e.v() >= vertexCount) {
                throw new IllegalArgumentException("Simpul sisi di luar batas.");
            }
            if (!covered[e.u()] && !covered[e.v()]) {
                covered[e.u()] = true;
                covered[e.v()] = true;
                cover.add(e.u());
                if (e.v() != e.u()) {
                    cover.add(e.v());
                }
            }
        }
        return cover;
    }

    /**
     * 2-Approximation Metric TSP menggunakan Prim MST + preorder DFS walk.
     */
    public static TspResult metricTsp2Approx(double[][] dist) {
        int n = dist.length;
        if (n == 0) {
            return new TspResult(new int[0], 0.0);
        }
        if (n == 1) {
            return new TspResult(new int[] {0}, 0.0);
        }

        double[] minEdge = new double[n];
        int[] parent = new int[n];
        boolean[] inMst = new boolean[n];
        Arrays.fill(minEdge, Double.POSITIVE_INFINITY);
        Arrays.fill(parent, -1);
        minEdge[0] = 0.0;

        for (int step = 0; step < n; step++) {
            int u = -1;
            for (int i = 0; i < n; i++) {
                if (!inMst[i] && (u == -1 || minEdge[i] < minEdge[u])) {
                    u = i;
                }
            }
            inMst[u] = true;
            for (int v = 0; v < n; v++) {
                if (!inMst[v] && dist[u][v] < minEdge[v]) {
                    minEdge[v] = dist[u][v];
                    parent[v] = u;
                }
            }
        }

        List<List<Integer>> tree = new ArrayList<>(n);
        for (int i = 0; i < n; i++) {
            tree.add(new ArrayList<>());
        }
        for (int v = 1; v < n; v++) {
            if (parent[v] >= 0) {
                tree.get(parent[v]).add(v);
            }
        }

        int[] tour = new int[n];
        int[] cursor = {0};
        preorder(0, tree, tour, cursor);

        double cost = 0.0;
        for (int i = 0; i < n; i++) {
            cost += dist[tour[i]][tour[(i + 1) % n]];
        }
        return new TspResult(tour, cost);
    }

    private static void preorder(int u, List<List<Integer>> tree, int[] tour, int[] cursor) {
        tour[cursor[0]++] = u;
        for (int v : tree.get(u)) {
            preorder(v, tree, tour, cursor);
        }
    }

    /**
     * FPTAS untuk 0/1 Knapsack: menjamin nilai >= (1 - epsilon) * OPT dalam O(n^3 / epsilon).
     */
    public static KnapsackResult knapsackFptas(List<Item> items, int capacity, double epsilon) {
        if (capacity < 0) {
            throw new IllegalArgumentException("Kapasitas tidak boleh negatif.");
        }
        if (epsilon <= 0.0 || epsilon >= 1.0) {
            throw new IllegalArgumentException("epsilon harus berada di (0, 1).");
        }
        if (items.isEmpty()) {
            return new KnapsackResult(0, 0);
        }

        int maxVal = 0;
        for (Item item : items) {
            if (item.weight() <= capacity && item.value() > maxVal) {
                maxVal = item.value();
            }
        }
        if (maxVal == 0) {
            return new KnapsackResult(0, 0);
        }

        int n = items.size();
        double k = (epsilon * maxVal) / n;
        int[] scaled = new int[n];
        int sumScaled = 0;
        for (int i = 0; i < n; i++) {
            Item item = items.get(i);
            if (item.weight() <= capacity) {
                scaled[i] = k > 0.0 ? (int) Math.floor(item.value() / k) : item.value();
                sumScaled += scaled[i];
            }
        }

        long inf = Long.MAX_VALUE / 4;
        long[] minWeight = new long[sumScaled + 1];
        int[] exactValue = new int[sumScaled + 1];
        Arrays.fill(minWeight, inf);
        minWeight[0] = 0;

        for (int i = 0; i < n; i++) {
            Item item = items.get(i);
            if (item.weight() > capacity) {
                continue;
            }
            int sv = scaled[i];
            for (int v = sumScaled; v >= sv; v--) {
                long candW = minWeight[v - sv] + item.weight();
                if (candW <= capacity) {
                    int candVal = exactValue[v - sv] + item.value();
                    if (candW < minWeight[v] || (candW == minWeight[v] && candVal > exactValue[v])) {
                        minWeight[v] = candW;
                        exactValue[v] = candVal;
                    }
                }
            }
        }

        int bestVal = 0;
        int bestWeight = 0;
        for (int v = 0; v <= sumScaled; v++) {
            if (minWeight[v] <= capacity && exactValue[v] > bestVal) {
                bestVal = exactValue[v];
                bestWeight = (int) minWeight[v];
            }
        }
        return new KnapsackResult(bestVal, bestWeight);
    }
}
