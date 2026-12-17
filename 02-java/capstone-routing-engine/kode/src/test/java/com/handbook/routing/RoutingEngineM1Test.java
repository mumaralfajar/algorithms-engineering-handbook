package com.handbook.routing;

import org.junit.jupiter.api.Test;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;

import static org.junit.jupiter.api.Assertions.*;

class RoutingEngineM1Test {
    @Test
    void csrGraph_ShouldMatchAdjacencyListOracleIncludingIsolatedVertices() {
        List<CsrGraph.DirectedEdge> edges = List.of(
            new CsrGraph.DirectedEdge(0, 2, 10),
            new CsrGraph.DirectedEdge(0, 1, 5),
            new CsrGraph.DirectedEdge(2, 4, 3),
            new CsrGraph.DirectedEdge(0, 2, 8) // parallel edge
        );
        CsrGraph graph = CsrGraph.build(5, edges); // vertex 1, 3, 4 out-degree = 0
        graph.assertInvariants();

        assertEquals(5, graph.vertexCount());
        assertEquals(4, graph.edgeCount());
        assertEquals(3, graph.outDegree(0));
        assertEquals(0, graph.outDegree(1));
        assertEquals(0, graph.outDegree(3));

        List<CsrGraph.DirectedEdge> from0 = graph.edgesFrom(0);
        assertEquals(3, from0.size());
    }

    @Test
    void indexedBinaryHeap_RandomFuzz_ShouldPreserveInvariantsAndMinOrder() {
        Random rng = new Random(501);
        int n = 200;
        IndexedBinaryHeap heap = new IndexedBinaryHeap(n);
        Map<Integer, Long> oracle = new HashMap<>();

        for (int step = 0; step < 3_000; step++) {
            int op = rng.nextInt(100);
            if (op < 65 || oracle.isEmpty()) {
                int v = rng.nextInt(n);
                long d = rng.nextInt(10_000);
                heap.pushOrDecrease(v, d);
                oracle.merge(v, d, Math::min);
            } else {
                int actualV = heap.popMinVertex();
                long actualD = heap.distanceOf(actualV);

                long expectedD = Long.MAX_VALUE;
                for (var e : oracle.entrySet()) {
                    if (e.getValue() < expectedD) {
                        expectedD = e.getValue();
                    }
                }
                assertEquals(expectedD, actualD);
                assertEquals(expectedD, oracle.remove(actualV));
            }
            if (step % 25 == 0) heap.assertInvariants();
        }
        heap.assertInvariants();
    }

    @Test
    void routingEngineM1_ShouldComputeExactShortestDistances() {
        List<CsrGraph.DirectedEdge> edges = new ArrayList<>();
        edges.add(new CsrGraph.DirectedEdge(0, 1, 10));
        edges.add(new CsrGraph.DirectedEdge(0, 2, 3));
        edges.add(new CsrGraph.DirectedEdge(2, 1, 4));
        edges.add(new CsrGraph.DirectedEdge(1, 3, 2));
        edges.add(new CsrGraph.DirectedEdge(2, 3, 8));

        RoutingEngineM1 engine = new RoutingEngineM1(5, edges);
        long[] dist = engine.relaxShortestPaths(0);

        assertEquals(0L, dist[0]);
        assertEquals(7L, dist[1]); // 0 -> 2 -> 1
        assertEquals(3L, dist[2]);
        assertEquals(9L, dist[3]); // 0 -> 2 -> 1 -> 3
        assertEquals(Long.MAX_VALUE, dist[4]); // unreachable
    }
}
