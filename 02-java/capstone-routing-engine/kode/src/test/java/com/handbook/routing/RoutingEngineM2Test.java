package com.handbook.routing;

import org.junit.jupiter.api.Test;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Random;
import java.util.Set;
import static org.junit.jupiter.api.Assertions.*;

final class RoutingEngineM2Test {
    @Test
    void kdTreeNearestAndBoundingBoxMatchLinearScanOracle() {
        var rng = new Random(20260301L);
        List<KdTree2D.SpatialPoint> points = new ArrayList<>(1000);
        for (int i = 0; i < 1000; i++) {
            points.add(new KdTree2D.SpatialPoint(i, rng.nextDouble() * 1000.0, rng.nextDouble() * 1000.0));
        }
        var kd = new KdTree2D(points);
        kd.assertInvariants();

        for (int q = 0; q < 100; q++) {
            double qx = rng.nextDouble() * 1000.0;
            double qy = rng.nextDouble() * 1000.0;
            var actual = kd.nearestNeighbor(qx, qy);

            double bestDist = Double.POSITIVE_INFINITY;
            int bestId = -1;
            for (var p : points) {
                double d = (p.x() - qx) * (p.x() - qx) + (p.y() - qy) * (p.y() - qy);
                if (d < bestDist) {
                    bestDist = d;
                    bestId = p.nodeId();
                }
            }
            double actualDist = (actual.x() - qx) * (actual.x() - qx) + (actual.y() - qy) * (actual.y() - qy);
            assertEquals(bestDist, actualDist, 1e-9);
            assertTrue(bestId >= 0);
        }

        Set<Integer> expectedBox = new HashSet<>();
        for (var p : points) {
            if (p.x() >= 200.0 && p.x() <= 450.0 && p.y() >= 300.0 && p.y() <= 600.0) {
                expectedBox.add(p.nodeId());
            }
        }
        assertEquals(expectedBox, new HashSet<>(kd.rangeQuery(200.0, 450.0, 300.0, 600.0)));
    }

    @Test
    void roadSegmentTreeFuzzOracleMatchesBruteForce() {
        var rng = new Random(20260302L);
        int n = 60;
        long[] oracle = new long[n];
        for (int i = 0; i < n; i++) oracle[i] = rng.nextInt(10, 50);

        var seg = new RoadSegmentTree(oracle);
        for (int step = 0; step < 1500; step++) {
            int a = rng.nextInt(n);
            int b = rng.nextInt(n);
            int l = Math.min(a, b);
            int r = Math.max(a, b);
            int op = rng.nextInt(3);
            if (op == 0) {
                long delta = rng.nextInt(-5, 25);
                seg.addCongestionRange(l, r, delta);
                for (int i = l; i <= r; i++) oracle[i] += delta;
            } else if (op == 1) {
                long exp = 0;
                for (int i = l; i <= r; i++) exp += oracle[i];
                assertEquals(exp, seg.queryTotalCongestion(l, r));
            } else {
                long exp = Long.MIN_VALUE;
                for (int i = l; i <= r; i++) exp = Math.max(exp, oracle[i]);
                assertEquals(exp, seg.queryPeakCongestion(l, r));
            }
        }
    }

    @Test
    void routingEngineM2IntegratesSpatialAndCongestionQueries() {
        var graph = CsrGraph.build(3, List.of(
                new CsrGraph.DirectedEdge(0, 1, 10),
                new CsrGraph.DirectedEdge(1, 2, 15)
        ));
        var coords = List.of(
                new KdTree2D.SpatialPoint(0, 0.0, 0.0),
                new KdTree2D.SpatialPoint(1, 10.0, 10.0),
                new KdTree2D.SpatialPoint(2, 20.0, 5.0)
        );
        var engine = new RoutingEngineM2(graph, coords, new long[]{5, 10, 2, 8});
        engine.assertInvariants();
        assertEquals(1, engine.snapNearestNode(9.5, 10.2));
        engine.addCorridorCongestion(1, 3, 4);
        assertEquals(32, engine.corridorTotalDelay(1, 3));
        assertEquals(14, engine.corridorPeakDelay(1, 3));
    }
}
