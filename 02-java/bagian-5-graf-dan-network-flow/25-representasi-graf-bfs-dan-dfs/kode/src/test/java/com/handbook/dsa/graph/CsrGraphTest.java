package com.handbook.dsa.graph;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import org.junit.jupiter.api.Test;

final class CsrGraphTest {
    @Test
    void csrNeighborsMatchAdjacencyListOracle() {
        List<CsrGraph.Edge> edges = List.of(
                new CsrGraph.Edge(0, 2),
                new CsrGraph.Edge(0, 1),
                new CsrGraph.Edge(1, 3),
                new CsrGraph.Edge(2, 3),
                new CsrGraph.Edge(3, 0));
        CsrGraph graph = CsrGraph.buildDirected(4, edges);

        assertArrayEquals(new int[] {2, 1}, graph.neighborsArray(0));
        assertArrayEquals(new int[] {3}, graph.neighborsArray(1));
        assertArrayEquals(new int[] {3}, graph.neighborsArray(2));
        assertArrayEquals(new int[] {0}, graph.neighborsArray(3));
    }

    @Test
    void bfsShortestPathComputesDistancesAndUnreachable() {
        List<CsrGraph.Edge> edges = List.of(
                new CsrGraph.Edge(0, 1),
                new CsrGraph.Edge(0, 2),
                new CsrGraph.Edge(1, 3),
                new CsrGraph.Edge(2, 3),
                new CsrGraph.Edge(3, 4));
        CsrGraph graph = CsrGraph.buildUndirected(6, edges);
        CsrGraph.BfsResult bfs = graph.bfsShortestPath(0);

        assertArrayEquals(new int[] {0, 1, 1, 2, 3, -1}, bfs.distances());
        assertArrayEquals(new int[] {0, 1, 3, 4}, bfs.reconstructPath(4));
        assertArrayEquals(new int[0], bfs.reconstructPath(5));
    }

    @Test
    void classifyDfsEdgesDetectsAllFourKindsAndParenthesisTheorem() {
        List<CsrGraph.Edge> edges = List.of(
                new CsrGraph.Edge(0, 1),
                new CsrGraph.Edge(1, 2),
                new CsrGraph.Edge(2, 0),
                new CsrGraph.Edge(0, 2),
                new CsrGraph.Edge(3, 1));
        CsrGraph graph = CsrGraph.buildDirected(4, edges);
        CsrGraph.DfsClassificationResult res = graph.classifyDfsEdges();

        assertTrue(res.hasCycle());
        assertTrue(res.edges().contains(new CsrGraph.ClassifiedEdge(0, 1, CsrGraph.EdgeKind.TREE)));
        assertTrue(res.edges().contains(new CsrGraph.ClassifiedEdge(2, 0, CsrGraph.EdgeKind.BACK)));
        assertTrue(res.edges().contains(new CsrGraph.ClassifiedEdge(0, 2, CsrGraph.EdgeKind.FORWARD)));
        assertTrue(res.edges().contains(new CsrGraph.ClassifiedEdge(3, 1, CsrGraph.EdgeKind.CROSS)));

        for (CsrGraph.ClassifiedEdge e : res.edges()) {
            if (e.kind() == CsrGraph.EdgeKind.TREE || e.kind() == CsrGraph.EdgeKind.FORWARD) {
                assertTrue(res.discoveryTime()[e.u()] < res.discoveryTime()[e.v()]);
                assertTrue(res.finishTime()[e.v()] < res.finishTime()[e.u()]);
            } else if (e.kind() == CsrGraph.EdgeKind.BACK) {
                assertTrue(res.discoveryTime()[e.v()] <= res.discoveryTime()[e.u()]);
                assertTrue(res.finishTime()[e.u()] <= res.finishTime()[e.v()]);
            }
        }
    }
}
