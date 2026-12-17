package com.handbook.routing;

import java.util.List;

/**
 * Milestone M1 Facade: menggabungkan CSR Graph kontigu dan Indexed Binary Heap
 * untuk memeriksa tetangga dan menjadwalkan simpul prioritas terendah.
 */
public final class RoutingEngineM1 {
    private final CsrGraph graph;

    public RoutingEngineM1(int vertexCount, List<CsrGraph.DirectedEdge> edges) {
        this.graph = CsrGraph.build(vertexCount, edges);
        this.graph.assertInvariants();
    }

    public CsrGraph graph() { return graph; }

    /**
     * Menghitung jarak minimum 1-hop atau multi-hop ringan melalui relaksasi terurut dari source
     * untuk memverifikasi integrasi CSR + IndexedBinaryHeap pada Milestone M1.
     */
    public long[] relaxShortestPaths(int source) {
        int n = graph.vertexCount();
        IndexedBinaryHeap pq = new IndexedBinaryHeap(n);
        long[] best = new long[n];
        for (int i = 0; i < n; i++) best[i] = Long.MAX_VALUE;

        best[source] = 0;
        pq.pushOrDecrease(source, 0);

        while (!pq.isEmpty()) {
            int u = pq.popMinVertex();
            long du = best[u];
            int start = graph.edgeStart(u);
            int end = graph.edgeEnd(u);
            for (int e = start; e < end; e++) {
                int v = graph.targetAt(e);
                long nd = du + graph.weightAt(e);
                if (nd < best[v]) {
                    best[v] = nd;
                    pq.pushOrDecrease(v, nd);
                }
            }
            pq.assertInvariants();
        }
        return best;
    }
}
