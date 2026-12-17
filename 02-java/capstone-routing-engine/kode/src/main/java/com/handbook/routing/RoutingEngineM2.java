package com.handbook.routing;

import java.util.List;

/**
 * Milestone M2 Routing Engine: menggabungkan CsrGraph, KdTree2D (GPS snapping & spatial bounding box),
 * dan RoadSegmentTree (Lazy Segment Tree untuk kepadatan segmen jalan dinamis).
 */
public final class RoutingEngineM2 {
    private final CsrGraph graph;
    private final KdTree2D spatialIndex;
    private final RoadSegmentTree segmentTree;

    public RoutingEngineM2(
            CsrGraph graph,
            List<KdTree2D.SpatialPoint> nodeCoordinates,
            long[] initialSegmentDelays) {
        this.graph = graph;
        this.spatialIndex = new KdTree2D(nodeCoordinates);
        this.segmentTree = new RoadSegmentTree(initialSegmentDelays);
    }

    public int snapNearestNode(double x, double y) {
        var nearest = spatialIndex.nearestNeighbor(x, y);
        if (nearest == null) throw new IllegalStateException("Graf kosong");
        return nearest.nodeId();
    }

    public List<Integer> nodesInBoundingBox(double minX, double maxX, double minY, double maxY) {
        return spatialIndex.rangeQuery(minX, maxX, minY, maxY);
    }

    public void addCorridorCongestion(int leftSegment, int rightSegment, long deltaDelay) {
        segmentTree.addCongestionRange(leftSegment, rightSegment, deltaDelay);
    }

    public long corridorTotalDelay(int leftSegment, int rightSegment) {
        return segmentTree.queryTotalCongestion(leftSegment, rightSegment);
    }

    public long corridorPeakDelay(int leftSegment, int rightSegment) {
        return segmentTree.queryPeakCongestion(leftSegment, rightSegment);
    }

    public CsrGraph graph() {
        return graph;
    }

    public void assertInvariants() {
        spatialIndex.assertInvariants();
        if (spatialIndex.size() != graph.vertexCount()) {
            throw new IllegalStateException("Jumlah koordinat tidak sama dengan jumlah simpul graf");
        }
    }
}
