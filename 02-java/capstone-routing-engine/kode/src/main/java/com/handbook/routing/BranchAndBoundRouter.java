package com.handbook.routing;

import java.util.Arrays;

/**
 * Branch-and-Bound eksak untuk tur multi-stop dengan lower bound minimum outgoing edge.
 */
public final class BranchAndBoundRouter {
    private BranchAndBoundRouter() {}

    public record TourResult(long bestCost, int[] bestOrder, long visitedNodes) {}

    public static TourResult solveTour(long[][] dist) {
        int n = dist.length;
        if (n <= 1) return new TourResult(0, new int[]{0}, 1);

        long[] minOut = new long[n];
        for (int i = 0; i < n; i++) {
            long m = Long.MAX_VALUE;
            for (int j = 0; j < n; j++) {
                if (i != j && dist[i][j] < m) m = dist[i][j];
            }
            minOut[i] = m;
        }

        long initialBound = Arrays.stream(minOut).sum();
        boolean[] visited = new boolean[n];
        visited[0] = true;
        int[] path = new int[n];
        path[0] = 0;
        int[] bestPath = new int[n];
        long[] bestCost = new long[]{Long.MAX_VALUE};
        long[] nodes = new long[1];

        dfs(dist, minOut, n, 0, 1, 0, initialBound, visited, path, bestPath, bestCost, nodes);
        return new TourResult(bestCost[0], bestPath, nodes[0]);
    }

    private static void dfs(
            long[][] dist,
            long[] minOut,
            int n,
            int u,
            int depth,
            long curCost,
            long remBound,
            boolean[] visited,
            int[] path,
            int[] bestPath,
            long[] bestCost,
            long[] nodes) {
        nodes[0]++;
        if (curCost + remBound >= bestCost[0]) return;
        if (depth == n) {
            long total = curCost + dist[u][0];
            if (total < bestCost[0]) {
                bestCost[0] = total;
                System.arraycopy(path, 0, bestPath, 0, n);
            }
            return;
        }

        for (int v = 1; v < n; v++) {
            if (visited[v]) continue;
            long nextCost = curCost + dist[u][v];
            long nextRemBound = remBound - minOut[u];
            if (nextCost + nextRemBound < bestCost[0]) {
                visited[v] = true;
                path[depth] = v;
                dfs(dist, minOut, n, v, depth + 1, nextCost, nextRemBound, visited, path, bestPath, bestCost, nodes);
                visited[v] = false;
            }
        }
    }
}
