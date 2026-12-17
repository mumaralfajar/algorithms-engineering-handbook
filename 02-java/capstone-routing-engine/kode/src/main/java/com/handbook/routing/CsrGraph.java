package com.handbook.routing;

import java.util.ArrayList;
import java.util.List;

/**
 * Representasi graf berarah berbobot Compressed Sparse Row (CSR):
 * seluruh edge tersimpan kontigu di array primitif tanpa pointer chasing object graph.
 */
public final class CsrGraph {
    public record DirectedEdge(int from, int to, long weight) {}

    private final int vertexCount;
    private final int[] rowOffsets;
    private final int[] targets;
    private final long[] weights;

    private CsrGraph(int vertexCount, int[] rowOffsets, int[] targets, long[] weights) {
        this.vertexCount = vertexCount;
        this.rowOffsets = rowOffsets;
        this.targets = targets;
        this.weights = weights;
    }

    public static CsrGraph build(int vertexCount, List<DirectedEdge> edges) {
        if (vertexCount < 0) throw new IllegalArgumentException("vertexCount < 0");
        int[] counts = new int[vertexCount];
        for (DirectedEdge e : edges) {
            if (e.from() < 0 || e.from() >= vertexCount || e.to() < 0 || e.to() >= vertexCount) {
                throw new IllegalArgumentException("Vertex out of range.");
            }
            if (e.weight() < 0) {
                throw new IllegalArgumentException("Bobot negatif tidak didukung pada routing dasar.");
            }
            counts[e.from()]++;
        }

        int[] offsets = new int[vertexCount + 1];
        for (int v = 0; v < vertexCount; v++) {
            offsets[v + 1] = offsets[v] + counts[v];
        }

        int edgeCount = edges.size();
        int[] tgt = new int[edgeCount];
        long[] wts = new long[edgeCount];
        int[] cursor = offsets.clone();

        for (DirectedEdge e : edges) {
            int pos = cursor[e.from()]++;
            tgt[pos] = e.to();
            wts[pos] = e.weight();
        }

        return new CsrGraph(vertexCount, offsets, tgt, wts);
    }

    public int vertexCount() { return vertexCount; }
    public int edgeCount() { return targets.length; }
    public int outDegree(int u) { return rowOffsets[u + 1] - rowOffsets[u]; }
    public int edgeStart(int u) { return rowOffsets[u]; }
    public int edgeEnd(int u) { return rowOffsets[u + 1]; }
    public int targetAt(int edgeIdx) { return targets[edgeIdx]; }
    public long weightAt(int edgeIdx) { return weights[edgeIdx]; }

    public List<DirectedEdge> edgesFrom(int u) {
        List<DirectedEdge> list = new ArrayList<>(outDegree(u));
        for (int idx = rowOffsets[u]; idx < rowOffsets[u + 1]; idx++) {
            list.add(new DirectedEdge(u, targets[idx], weights[idx]));
        }
        return list;
    }

    public void assertInvariants() {
        if (rowOffsets.length != vertexCount + 1) throw new IllegalStateException("Panjang rowOffsets salah.");
        if (rowOffsets[0] != 0 || rowOffsets[vertexCount] != targets.length) {
            throw new IllegalStateException("Batas awal/akhir rowOffsets salah.");
        }
        for (int v = 0; v < vertexCount; v++) {
            if (rowOffsets[v] > rowOffsets[v + 1]) {
                throw new IllegalStateException("rowOffsets tidak monoton.");
            }
        }
        for (int t : targets) {
            if (t < 0 || t >= vertexCount) throw new IllegalStateException("Target vertex invalid.");
        }
    }
}
