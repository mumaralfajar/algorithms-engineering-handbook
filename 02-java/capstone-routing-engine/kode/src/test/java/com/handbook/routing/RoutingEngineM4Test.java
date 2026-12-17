package com.handbook.routing;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import org.junit.jupiter.api.Test;

final class RoutingEngineM4Test {
    @Test
    void differentialOracleAStarMatchesDijkstraWithEqualOrFewerExpansions() {
        Random rng = new Random(202604L);
        for (int tc = 0; tc < 20; tc++) {
            int n = 15;
            double[] xs = new double[n];
            double[] ys = new double[n];
            for (int i = 0; i < n; i++) {
                xs[i] = rng.nextDouble() * 100.0;
                ys[i] = rng.nextDouble() * 100.0;
            }

            List<CsrGraph.DirectedEdge> edges = new ArrayList<>();
            for (int u = 0; u < n; u++) {
                for (int v = 0; v < n; v++) {
                    if (u != v && rng.nextDouble() < 0.35) {
                        long euclid = (long) Math.ceil(Math.hypot(xs[u] - xs[v], ys[u] - ys[v]));
                        long roadWeight = euclid + rng.nextInt(15);
                        edges.add(new CsrGraph.DirectedEdge(u, v, roadWeight));
                    }
                }
            }

            CsrGraph graph = CsrGraph.build(n, edges);
            RoutingEngineM4 engine = new RoutingEngineM4(graph, xs, ys, 1.0);
            engine.assertInvariants();

            var dj = engine.shortestPathDijkstra(0, n - 1);
            var astar = engine.shortestPathAStar(0, n - 1);

            assertEquals(dj.totalDistance(), astar.totalDistance());
            assertTrue(astar.expandedNodes() <= dj.expandedNodes());
            if (dj.totalDistance() >= 0) {
                assertEquals(0, astar.path()[0]);
                assertEquals(n - 1, astar.path()[astar.path().length - 1]);
            }
        }
    }

    @Test
    void backboneMstAndCorridorDinicMaxFlowMinCut() {
        List<CsrGraph.DirectedEdge> edges = List.of(
                new CsrGraph.DirectedEdge(0, 1, 10),
                new CsrGraph.DirectedEdge(0, 2, 5),
                new CsrGraph.DirectedEdge(1, 3, 7),
                new CsrGraph.DirectedEdge(2, 1, 3),
                new CsrGraph.DirectedEdge(2, 3, 9));
        CsrGraph graph = CsrGraph.build(4, edges);
        double[] xs = {0, 1, 1, 2};
        double[] ys = {0, 1, -1, 0};

        RoutingEngineM4 engine = new RoutingEngineM4(graph, xs, ys, 1.0);
        var mst = engine.computeBackboneMst();
        assertTrue(mst.connected());
        assertEquals(3, mst.edges().size());
        assertEquals(15L, mst.totalWeight()); // (0,2)=5 + (2,1)=3 + (1,3)=7

        var cut = engine.analyzeCorridorBottleneck(edges, 0, 3);
        assertEquals(12L, cut.cutCapacity()); // 0->2->3 (5) + 0->1->3 (7) = 12
        assertTrue(cut.sourceSide().contains(0));
        assertFalse(cut.sourceSide().contains(3));
        engine.assertInvariants();
    }
}
