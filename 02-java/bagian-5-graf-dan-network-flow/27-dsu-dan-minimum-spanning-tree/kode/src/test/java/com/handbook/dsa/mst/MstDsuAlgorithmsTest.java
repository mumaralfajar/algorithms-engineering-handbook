package com.handbook.dsa.mst;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import org.junit.jupiter.api.Test;

final class MstDsuAlgorithmsTest {
    @Test
    void dsuTracksComponentsAndInvariants() {
        var dsu = new MstDsuAlgorithms.DisjointSetUnion(5);
        assertEquals(5, dsu.componentCount());
        assertTrue(dsu.union(0, 1));
        assertTrue(dsu.union(2, 3));
        assertFalse(dsu.union(0, 1));
        assertEquals(3, dsu.componentCount());
        assertTrue(dsu.union(1, 3));
        assertEquals(2, dsu.componentCount());
        assertEquals(dsu.find(0), dsu.find(2));
        dsu.assertInvariants();
    }

    @Test
    void differentialOracleKruskalMatchesPrim() {
        Random rng = new Random(202627L);
        for (int tc = 0; tc < 30; tc++) {
            int n = 2 + rng.nextInt(24);
            List<MstDsuAlgorithms.WeightedEdge> edges = new ArrayList<>();
            for (int i = 1; i < n; i++) {
                edges.add(new MstDsuAlgorithms.WeightedEdge(
                        rng.nextInt(i), i, rng.nextInt(-20, 100)));
            }
            int extra = rng.nextInt(n * 2 + 1);
            for (int i = 0; i < extra; i++) {
                int u = rng.nextInt(n);
                int v = rng.nextInt(n);
                if (u != v) {
                    edges.add(new MstDsuAlgorithms.WeightedEdge(u, v, rng.nextInt(-20, 100)));
                }
            }

            var kruskal = MstDsuAlgorithms.kruskalMst(n, edges);
            var prim = MstDsuAlgorithms.primMst(n, edges);

            assertTrue(kruskal.connected());
            assertTrue(prim.connected());
            assertEquals(n - 1, kruskal.edges().size());
            assertEquals(n - 1, prim.edges().size());
            assertEquals(kruskal.totalWeight(), prim.totalWeight());
        }
    }

    @Test
    void disconnectedGraphReportsConnectedFalse() {
        var edges = List.of(
                new MstDsuAlgorithms.WeightedEdge(0, 1, 5),
                new MstDsuAlgorithms.WeightedEdge(2, 3, 7));
        assertFalse(MstDsuAlgorithms.kruskalMst(4, edges).connected());
        assertFalse(MstDsuAlgorithms.primMst(4, edges).connected());
    }
}
