package com.handbook.dsa.flow;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import java.util.Random;
import org.junit.jupiter.api.Test;

final class NetworkFlowAlgorithmsTest {
    @Test
    void differentialOracleEdmondsKarpMatchesDinicAndMinCut() {
        Random rng = new Random(202630L);
        for (int tc = 0; tc < 30; tc++) {
            int n = 4 + rng.nextInt(14);
            int m = n + rng.nextInt(n * 2 + 1);
            int source = 0;
            int sink = n - 1;

            var ek = new NetworkFlowAlgorithms.EdmondsKarpSolver(n);
            var dinic = new NetworkFlowAlgorithms.DinicSolver(n);

            for (int i = 0; i < m; i++) {
                int u = rng.nextInt(n);
                int v = rng.nextInt(n);
                if (u == v) continue;
                long cap = 1 + rng.nextInt(50);
                ek.addEdge(u, v, cap);
                dinic.addEdge(u, v, cap);
            }

            long flowEk = ek.maxFlow(source, sink);
            long flowDinic = dinic.maxFlow(source, sink);
            var minCut = dinic.extractMinCut(source);

            assertEquals(flowEk, flowDinic);
            assertEquals(flowDinic, minCut.cutCapacity());
            assertTrue(minCut.sourceSide().contains(source));
            assertFalse(minCut.sourceSide().contains(sink));
        }
    }

    @Test
    void maxBipartiteMatchingHandlesPerfectHallAndEmpty() {
        var perfect = List.of(
                new int[] {0, 0}, new int[] {0, 1},
                new int[] {1, 1}, new int[] {1, 2},
                new int[] {2, 0}, new int[] {2, 2});
        assertEquals(3, NetworkFlowAlgorithms.maxBipartiteMatching(3, 3, perfect));

        var hallViolation = List.of(new int[] {0, 0}, new int[] {1, 0}, new int[] {2, 1});
        assertEquals(2, NetworkFlowAlgorithms.maxBipartiteMatching(3, 3, hallViolation));

        assertEquals(0, NetworkFlowAlgorithms.maxBipartiteMatching(3, 3, List.of()));
    }
}
