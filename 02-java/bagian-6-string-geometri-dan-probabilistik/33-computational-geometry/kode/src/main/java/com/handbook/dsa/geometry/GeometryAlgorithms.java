package com.handbook.dsa.geometry;

import java.math.BigInteger;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

public final class GeometryAlgorithms {
    private GeometryAlgorithms() {}

    public record Point2D(long x, long y) {}

    public static int orientation(Point2D a, Point2D b, Point2D c) {
        BigInteger cross = BigInteger.valueOf(b.x() - a.x())
                .multiply(BigInteger.valueOf(c.y() - a.y()))
                .subtract(BigInteger.valueOf(b.y() - a.y())
                        .multiply(BigInteger.valueOf(c.x() - a.x())));
        return cross.signum();
    }

    private static boolean onSegment(Point2D p, Point2D q, Point2D r) {
        return q.x() >= Math.min(p.x(), r.x())
                && q.x() <= Math.max(p.x(), r.x())
                && q.y() >= Math.min(p.y(), r.y())
                && q.y() <= Math.max(p.y(), r.y());
    }

    public static boolean segmentsIntersect(Point2D p1, Point2D q1, Point2D p2, Point2D q2) {
        int o1 = orientation(p1, q1, p2);
        int o2 = orientation(p1, q1, q2);
        int o3 = orientation(p2, q2, p1);
        int o4 = orientation(p2, q2, q1);

        if (o1 != o2 && o3 != o4) return true;
        if (o1 == 0 && onSegment(p1, p2, q1)) return true;
        if (o2 == 0 && onSegment(p1, q2, q1)) return true;
        if (o3 == 0 && onSegment(p2, p1, q2)) return true;
        if (o4 == 0 && onSegment(p2, q1, q2)) return true;
        return false;
    }

    public static List<Point2D> convexHullAndrew(List<Point2D> points) {
        if (points.isEmpty()) return List.of();
        List<Point2D> sorted = points.stream()
                .distinct()
                .sorted(Comparator.comparingLong(Point2D::x).thenComparingLong(Point2D::y))
                .toList();
        if (sorted.size() <= 2) return sorted;

        List<Point2D> hull = new ArrayList<>(sorted.size() * 2);
        for (Point2D p : sorted) {
            while (hull.size() >= 2
                    && orientation(hull.get(hull.size() - 2), hull.getLast(), p) <= 0) {
                hull.removeLast();
            }
            hull.add(p);
        }

        int lowerCount = hull.size();
        for (int i = sorted.size() - 2; i >= 0; i--) {
            Point2D p = sorted.get(i);
            while (hull.size() > lowerCount
                    && orientation(hull.get(hull.size() - 2), hull.getLast(), p) <= 0) {
                hull.removeLast();
            }
            hull.add(p);
        }

        hull.removeLast();
        return hull;
    }

    public static BigInteger distanceSquared(Point2D a, Point2D b) {
        BigInteger dx = BigInteger.valueOf(a.x()).subtract(BigInteger.valueOf(b.x()));
        BigInteger dy = BigInteger.valueOf(a.y()).subtract(BigInteger.valueOf(b.y()));
        return dx.multiply(dx).add(dy.multiply(dy));
    }

    public static BigInteger closestPairDistanceSquared(List<Point2D> points) {
        if (points.size() < 2) {
            throw new IllegalArgumentException("Minimal 2 titik diperlukan.");
        }
        List<Point2D> px = points.stream()
                .sorted(Comparator.comparingLong(Point2D::x).thenComparingLong(Point2D::y))
                .toList();
        List<Point2D> py = points.stream()
                .sorted(Comparator.comparingLong(Point2D::y).thenComparingLong(Point2D::x))
                .toList();
        return closestSolve(px, py);
    }

    private static BigInteger closestSolve(List<Point2D> px, List<Point2D> py) {
        int n = px.size();
        if (n <= 3) {
            BigInteger best = distanceSquared(px.get(0), px.get(1));
            for (int i = 0; i < n; i++) {
                for (int j = i + 1; j < n; j++) {
                    BigInteger d = distanceSquared(px.get(i), px.get(j));
                    if (d.compareTo(best) < 0) best = d;
                }
            }
            return best;
        }

        int mid = n / 2;
        Point2D midPoint = px.get(mid);
        List<Point2D> leftY = new ArrayList<>(mid);
        List<Point2D> rightY = new ArrayList<>(n - mid);
        for (Point2D p : py) {
            if (p.x() < midPoint.x() || (p.x() == midPoint.x() && p.y() < midPoint.y())) {
                leftY.add(p);
            } else {
                rightY.add(p);
            }
        }

        if (leftY.isEmpty() || rightY.isEmpty()) {
            BigInteger best = distanceSquared(px.get(0), px.get(1));
            for (int i = 0; i < n; i++) {
                for (int j = i + 1; j < n; j++) {
                    BigInteger d = distanceSquared(px.get(i), px.get(j));
                    if (d.compareTo(best) < 0) best = d;
                }
            }
            return best;
        }

        BigInteger dl = closestSolve(px.subList(0, mid), leftY);
        BigInteger dr = closestSolve(px.subList(mid, n), rightY);
        BigInteger deltaSq = dl.compareTo(dr) <= 0 ? dl : dr;

        List<Point2D> strip = new ArrayList<>();
        for (Point2D p : py) {
            BigInteger dx = BigInteger.valueOf(p.x()).subtract(BigInteger.valueOf(midPoint.x()));
            if (dx.multiply(dx).compareTo(deltaSq) < 0) {
                strip.add(p);
            }
        }

        for (int i = 0; i < strip.size(); i++) {
            for (int j = i + 1; j < strip.size(); j++) {
                BigInteger dy = BigInteger.valueOf(strip.get(j).y())
                        .subtract(BigInteger.valueOf(strip.get(i).y()));
                if (dy.multiply(dy).compareTo(deltaSq) >= 0) break;
                BigInteger d = distanceSquared(strip.get(i), strip.get(j));
                if (d.compareTo(deltaSq) < 0) deltaSq = d;
            }
        }
        return deltaSq;
    }
}
