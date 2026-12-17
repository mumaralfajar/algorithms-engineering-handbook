package com.handbook.dsa.apsp;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import org.junit.jupiter.api.Test;

final class AllPairsAlgorithmsTest {
    @Test
    void differentialOracleFloydWarshallMatchesJohnson() {
        Random rng = new Random(202629L);
        for (int tc = 0; tc < 25; tc++) {
            int n = 3 + rng.nextInt(15);
            long[] phi = new long[n];
            for (int i = 0; i < n; i++) phi[i] = rng.nextInt(-15, 16);

            int m = n + rng.nextInt(n * 2 + 1);
            List<AllPairsAlgorithms.DirectedEdge> edges = new ArrayList<>(m);
            for (int i = 0; i < m; i++) {
                int u = rng.nextInt(n);
                int v = rng.nextInt(n);
                long w = rng.nextInt(30) + phi[v] - phi[u];
                edges.add(new AllPairsAlgorithms.DirectedEdge(u, v, w));
            }

            var fw = AllPairsAlgorithms.floydWarshall(n, edges);
            var johnson = AllPairsAlgorithms.johnsonAllPairs(n, edges);

            assertFalse(fw.hasNegativeCycle());
            assertFalse(johnson.hasNegativeCycle());
            for (int u = 0; u < n; u++) {
                assertArrayEquals(fw.distances()[u], johnson.distances()[u]);
            }
        }
    }

    @Test
    void floydWarshallReconstructsPathAndDetectsNegativeCycle() {
        var edges = List.of(
                new AllPairsAlgorithms.DirectedEdge(0, 1, 3),
                new AllPairsAlgorithms.DirectedEdge(1, 2, -2),
                new AllPairsAlgorithms.DirectedEdge(2, 3, 4),
                new AllPairsAlgorithms.DirectedEdge(0, 3, 10));
        var fw = AllPairsAlgorithms.floydWarshall(4, edges);
        assertFalse(fw.hasNegativeCycle());
        assertEquals(5L, fw.distances()[0][3]);
        assertArrayEquals(new int[] {0, 1, 2, 3}, fw.reconstructPath(0, 3));
        assertArrayEquals(new int[0], fw.reconstructPath(3, 0));

        var cyclic = List.of(
                new AllPairsAlgorithms.DirectedEdge(0, 1, 2),
                new AllPairsAlgorithms.DirectedEdge(1, 2, -4),
                new AllPairsAlgorithms.DirectedEdge(2, 0, 1));
        assertTrue(AllPairsAlgorithms.floydWarshall(3, cyclic).hasNegativeCycle());
        assertTrue(AllPairsAlgorithms.johnsonAllPairs(3, cyclic).hasNegativeCycle());
    }
}
