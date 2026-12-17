package com.handbook.dsa.geometry;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.math.BigInteger;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import org.junit.jupiter.api.Test;

final class GeometryAlgorithmsTest {
    @Test
    void segmentsIntersectCoversCrossingParallelCollinearAndOverflow() {
        assertTrue(GeometryAlgorithms.segmentsIntersect(
                new GeometryAlgorithms.Point2D(0, 0),
                new GeometryAlgorithms.Point2D(4, 4),
                new GeometryAlgorithms.Point2D(0, 4),
                new GeometryAlgorithms.Point2D(4, 0)));
        assertFalse(GeometryAlgorithms.segmentsIntersect(
                new GeometryAlgorithms.Point2D(0, 0),
                new GeometryAlgorithms.Point2D(4, 0),
                new GeometryAlgorithms.Point2D(0, 2),
                new GeometryAlgorithms.Point2D(4, 2)));
        assertTrue(GeometryAlgorithms.segmentsIntersect(
                new GeometryAlgorithms.Point2D(0, 0),
                new GeometryAlgorithms.Point2D(5, 0),
                new GeometryAlgorithms.Point2D(3, 0),
                new GeometryAlgorithms.Point2D(8, 0)));
        assertEquals(1, GeometryAlgorithms.orientation(
                new GeometryAlgorithms.Point2D(0, 0),
                new GeometryAlgorithms.Point2D(2_000_000_000L, 0),
                new GeometryAlgorithms.Point2D(0, 2_000_000_000L)));
    }

    @Test
    void convexHullAndrewSatisfiesStrictCcwAndContainment() {
        Random rng = new Random(202633L);
        List<GeometryAlgorithms.Point2D> pts = new ArrayList<>(60);
        for (int i = 0; i < 60; i++) {
            pts.add(new GeometryAlgorithms.Point2D(rng.nextInt(-50, 51), rng.nextInt(-50, 51)));
        }

        List<GeometryAlgorithms.Point2D> hull = GeometryAlgorithms.convexHullAndrew(pts);
        assertTrue(hull.size() >= 3);

        for (int i = 0; i < hull.size(); i++) {
            var a = hull.get(i);
            var b = hull.get((i + 1) % hull.size());
            var c = hull.get((i + 2) % hull.size());
            assertEquals(1, GeometryAlgorithms.orientation(a, b, c));
            for (var p : pts) {
                assertTrue(GeometryAlgorithms.orientation(a, b, p) >= 0);
            }
        }
    }

    @Test
    void differentialOracleClosestPairMatchesBruteForce() {
        Random rng = new Random(9933L);
        for (int tc = 0; tc < 25; tc++) {
            int n = 2 + rng.nextInt(78);
            List<GeometryAlgorithms.Point2D> pts = new ArrayList<>(n);
            for (int i = 0; i < n; i++) {
                pts.add(new GeometryAlgorithms.Point2D(
                        rng.nextInt(-200, 201), rng.nextInt(-200, 201)));
            }

            BigInteger oracle = GeometryAlgorithms.distanceSquared(pts.get(0), pts.get(1));
            for (int i = 0; i < n; i++) {
                for (int j = i + 1; j < n; j++) {
                    BigInteger d = GeometryAlgorithms.distanceSquared(pts.get(i), pts.get(j));
                    if (d.compareTo(oracle) < 0) oracle = d;
                }
            }
            assertEquals(oracle, GeometryAlgorithms.closestPairDistanceSquared(pts));
        }
    }
}
