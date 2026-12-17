package com.handbook.dsa.sssp;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Random;
import org.junit.jupiter.api.Test;

final class ShortestPathAlgorithmsTest {
    @Test
    void differentialOracleDijkstraMatchesBellmanFord() {
        Random rng = new Random(202628L);
        for (int tc = 0; tc < 30; tc++) {
            int n = 3 + rng.nextInt(18);
            int m = n + rng.nextInt(n * 2 + 1);
            List<ShortestPathAlgorithms.DirectedWeightedEdge> edges = new ArrayList<>(m);
            for (int i = 0; i < m; i++) {
                edges.add(new ShortestPathAlgorithms.DirectedWeightedEdge(
                        rng.nextInt(n), rng.nextInt(n), rng.nextInt(50)));
            }
            long[] d = ShortestPathAlgorithms.dijkstra(n, edges, 0);
            var bf = ShortestPathAlgorithms.bellmanFord(n, edges, 0);
            assertFalse(bf.hasNegativeCycle());
            assertArrayEquals(bf.distances(), d);
        }
    }

    @Test
    void bellmanFordDetectsReachableNegativeCycleOnly() {
        var safe = List.of(
                new ShortestPathAlgorithms.DirectedWeightedEdge(0, 1, 4),
                new ShortestPathAlgorithms.DirectedWeightedEdge(1, 4, -2),
                new ShortestPathAlgorithms.DirectedWeightedEdge(2, 3, -5),
                new ShortestPathAlgorithms.DirectedWeightedEdge(3, 2, -5));
        var safeRes = ShortestPathAlgorithms.bellmanFord(5, safe, 0);
        assertFalse(safeRes.hasNegativeCycle());
        assertEquals(2L, safeRes.distances()[4]);

        var cyclic = List.of(
                new ShortestPathAlgorithms.DirectedWeightedEdge(0, 1, 1),
                new ShortestPathAlgorithms.DirectedWeightedEdge(1, 2, -2),
                new ShortestPathAlgorithms.DirectedWeightedEdge(2, 1, -2));
        assertTrue(ShortestPathAlgorithms.bellmanFord(3, cyclic, 0).hasNegativeCycle());
    }

    @Test
    void differentialOracleAStarMatchesBfsGrid() {
        Random rng = new Random(8828L);
        for (int tc = 0; tc < 20; tc++) {
            int rows = 10;
            int cols = 10;
            boolean[][] blocked = new boolean[rows][cols];
            for (int r = 0; r < rows; r++) {
                for (int c = 0; c < cols; c++) {
                    if (!(r == 0 && c == 0) && !(r == 9 && c == 9) && rng.nextDouble() < 0.25) {
                        blocked[r][c] = true;
                    }
                }
            }
            int bfsDist = bfsGridOracle(blocked, 0, 0, 9, 9);
            var aStar = ShortestPathAlgorithms.aStarGrid(blocked, 0, 0, 9, 9);
            assertEquals(bfsDist, aStar.distance());
            if (bfsDist >= 0) {
                assertEquals(bfsDist + 1, aStar.path().size());
                assertEquals(new ShortestPathAlgorithms.GridPos(0, 0), aStar.path().getFirst());
                assertEquals(new ShortestPathAlgorithms.GridPos(9, 9), aStar.path().getLast());
            }
        }
    }

    private static int bfsGridOracle(boolean[][] blocked, int sr, int sc, int gr, int gc) {
        int rows = blocked.length;
        int cols = blocked[0].length;
        int[][] dist = new int[rows][cols];
        for (int[] row : dist) Arrays.fill(row, -1);
        ArrayDeque<int[]> q = new ArrayDeque<>();
        dist[sr][sc] = 0;
        q.add(new int[] {sr, sc});
        int[] dr = {-1, 1, 0, 0};
        int[] dc = {0, 0, -1, 1};
        while (!q.isEmpty()) {
            int[] cur = q.poll();
            if (cur[0] == gr && cur[1] == gc) return dist[cur[0]][cur[1]];
            for (int k = 0; k < 4; k++) {
                int nr = cur[0] + dr[k];
                int nc = cur[1] + dc[k];
                if (nr >= 0 && nr < rows && nc >= 0 && nc < cols
                        && !blocked[nr][nc] && dist[nr][nc] == -1) {
                    dist[nr][nc] = dist[cur[0]][cur[1]] + 1;
                    q.add(new int[] {nr, nc});
                }
            }
        }
        return -1;
    }
}
