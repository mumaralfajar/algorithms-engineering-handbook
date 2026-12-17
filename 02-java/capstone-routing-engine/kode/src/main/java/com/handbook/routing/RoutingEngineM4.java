package com.handbook.routing;

import java.util.ArrayList;
import java.util.List;

/**
 * Fasad Capstone Mini Network & Routing Engine Milestone M4:
 * mengomposisikan CsrGraph + ShortestPathRouter (Dijkstra & A* Euclidean)
 * + NetworkBackboneMst (Kruskal) + CorridorDinicMaxFlow (Dinic & Min-Cut).
 */
public final class RoutingEngineM4 {
    private final CsrGraph graph;
    private final double[] xs;
    private final double[] ys;
    private final double minSpeedFactor;

    public RoutingEngineM4(
            CsrGraph graph, double[] xs, double[] ys, double minSpeedFactor) {
        if (xs.length != graph.vertexCount() || ys.length != graph.vertexCount()) {
            throw new IllegalArgumentException("Panjang koordinat harus sama dengan jumlah simpul.");
        }
        if (minSpeedFactor <= 0.0) {
            throw new IllegalArgumentException("minSpeedFactor harus > 0.");
        }
        this.graph = graph;
        this.xs = xs.clone();
        this.ys = ys.clone();
        this.minSpeedFactor = minSpeedFactor;
    }

    public ShortestPathRouter.RouteResult shortestPathDijkstra(int source, int target) {
        return ShortestPathRouter.dijkstra(graph, source, target);
    }

    public ShortestPathRouter.RouteResult shortestPathAStar(int source, int target) {
        return ShortestPathRouter.aStarEuclidean(graph, xs, ys, minSpeedFactor, source, target);
    }

    public NetworkBackboneMst.MstBackboneResult computeBackboneMst() {
        int n = graph.vertexCount();
        List<NetworkBackboneMst.BackboneEdge> edges = new ArrayList<>(graph.edgeCount());
        for (int u = 0; u < n; u++) {
            for (int idx = graph.edgeStart(u); idx < graph.edgeEnd(u); idx++) {
                edges.add(new NetworkBackboneMst.BackboneEdge(
                        u, graph.targetAt(idx), graph.weightAt(idx)));
            }
        }
        return NetworkBackboneMst.kruskal(n, edges);
    }

    public CorridorDinicMaxFlow.MinCutSummary analyzeCorridorBottleneck(
            List<CsrGraph.DirectedEdge> capacities, int source, int sink) {
        CorridorDinicMaxFlow dinic = new CorridorDinicMaxFlow(graph.vertexCount());
        for (CsrGraph.DirectedEdge e : capacities) {
            dinic.addCorridor(e.from(), e.to(), e.weight());
        }
        long maxFlow = dinic.maxThroughput(source, sink);
        CorridorDinicMaxFlow.MinCutSummary cut = dinic.extractMinCut(source);
        if (maxFlow != cut.cutCapacity()) {
            throw new IllegalStateException("Max-Flow Min-Cut invariant gagal.");
        }
        return cut;
    }

    public void assertInvariants() {
        graph.assertInvariants();
    }
}
