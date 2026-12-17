package com.handbook.routing;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/**
 * Aproksimasi Metric TSP untuk tur pengiriman logistik:
 * 1. 2-Approximation berbasis Prim MST + Preorder DFS walk
 * 2. Perbaikan lokal 2-Opt yang hanya menerima swap bila total biaya turun ketat
 */
public final class MetricTspApproximator {
    public record TspTourResult(int[] tour, double totalCost, int twoOptSwaps) {}

    private MetricTspApproximator() {}

    public static TspTourResult solve2Approx(double[][] dist) {
        validateMatrix(dist);
        int n = dist.length;
        if (n == 0) {
            return new TspTourResult(new int[0], 0.0, 0);
        }
        if (n == 1) {
            return new TspTourResult(new int[] {0}, 0.0, 0);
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
        return new TspTourResult(tour, tourCost(tour, dist), 0);
    }

    public static TspTourResult improveWith2Opt(int[] initialTour, double[][] dist) {
        validateMatrix(dist);
        int n = dist.length;
        if (initialTour.length != n) {
            throw new IllegalArgumentException("Panjang tour harus sama dengan ukuran matriks.");
        }
        if (n <= 3) {
            return new TspTourResult(initialTour.clone(), tourCost(initialTour, dist), 0);
        }

        int[] tour = initialTour.clone();
        int swaps = 0;
        boolean improved = true;
        while (improved) {
            improved = false;
            for (int i = 1; i < n - 1; i++) {
                for (int j = i + 1; j < n; j++) {
                    int a = tour[i - 1];
                    int b = tour[i];
                    int c = tour[j];
                    int d = tour[(j + 1) % n];

                    double before = dist[a][b] + dist[c][d];
                    double after = dist[a][c] + dist[b][d];
                    if (after + 1e-9 < before) {
                        reverseSegment(tour, i, j);
                        swaps++;
                        improved = true;
                    }
                }
            }
        }
        return new TspTourResult(tour, tourCost(tour, dist), swaps);
    }

    public static double tourCost(int[] tour, double[][] dist) {
        if (tour.length <= 1) {
            return 0.0;
        }
        double total = 0.0;
        for (int i = 0; i < tour.length; i++) {
            total += dist[tour[i]][tour[(i + 1) % tour.length]];
        }
        return total;
    }

    private static void preorder(int u, List<List<Integer>> tree, int[] tour, int[] cursor) {
        tour[cursor[0]++] = u;
        for (int v : tree.get(u)) {
            preorder(v, tree, tour, cursor);
        }
    }

    private static void reverseSegment(int[] tour, int left, int right) {
        while (left < right) {
            int tmp = tour[left];
            tour[left] = tour[right];
            tour[right] = tmp;
            left++;
            right--;
        }
    }

    private static void validateMatrix(double[][] dist) {
        if (dist == null) {
            throw new IllegalArgumentException("Matriks jarak tidak boleh null.");
        }
        for (double[] row : dist) {
            if (row == null || row.length != dist.length) {
                throw new IllegalArgumentException("Matriks jarak harus persegi.");
            }
        }
    }
}
