package com.handbook.routing;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;

/**
 * 2D KD-Tree untuk mengindeks koordinat simpul jaringan jalan (GPS snapping & range query).
 */
public final class KdTree2D {
    public record SpatialPoint(int nodeId, double x, double y) {}

    private static final class Node {
        final SpatialPoint point;
        final int axis; // 0 = X, 1 = Y
        Node left;
        Node right;

        Node(SpatialPoint point, int axis) {
            this.point = point;
            this.axis = axis;
        }
    }

    private final Node root;
    private final int size;

    public KdTree2D(List<SpatialPoint> points) {
        this.size = points.size();
        SpatialPoint[] arr = points.toArray(SpatialPoint[]::new);
        this.root = build(arr, 0, arr.length, 0);
    }

    public int size() {
        return size;
    }

    public SpatialPoint nearestNeighbor(double qx, double qy) {
        if (root == null) return null;
        Best best = new Best();
        searchNearest(root, qx, qy, best);
        return best.point;
    }

    public List<Integer> rangeQuery(double minX, double maxX, double minY, double maxY) {
        List<Integer> out = new ArrayList<>();
        if (minX > maxX || minY > maxY) return out;
        searchRange(root, minX, maxX, minY, maxY, out);
        return out;
    }

    public void assertInvariants() {
        int counted = verify(root, Double.NEGATIVE_INFINITY, Double.POSITIVE_INFINITY,
                Double.NEGATIVE_INFINITY, Double.POSITIVE_INFINITY, 0);
        if (counted != size) {
            throw new IllegalStateException("KdTree2D size mismatch: " + counted + " != " + size);
        }
    }

    private static Node build(SpatialPoint[] arr, int lo, int hi, int depth) {
        if (lo >= hi) return null;
        int axis = depth & 1;
        Arrays.sort(arr, lo, hi, axis == 0
                ? Comparator.comparingDouble(SpatialPoint::x)
                : Comparator.comparingDouble(SpatialPoint::y));
        int mid = lo + ((hi - lo) >>> 1);
        var node = new Node(arr[mid], axis);
        node.left = build(arr, lo, mid, depth + 1);
        node.right = build(arr, mid + 1, hi, depth + 1);
        return node;
    }

    private static final class Best {
        SpatialPoint point;
        double distSq = Double.POSITIVE_INFINITY;
    }

    private static void searchNearest(Node node, double qx, double qy, Best best) {
        if (node == null) return;
        double dx = qx - node.point.x();
        double dy = qy - node.point.y();
        double d2 = dx * dx + dy * dy;
        if (d2 < best.distSq) {
            best.distSq = d2;
            best.point = node.point;
        }
        double diff = node.axis == 0 ? qx - node.point.x() : qy - node.point.y();
        Node near = diff <= 0 ? node.left : node.right;
        Node far = diff <= 0 ? node.right : node.left;

        searchNearest(near, qx, qy, best);
        if (diff * diff < best.distSq) {
            searchNearest(far, qx, qy, best);
        }
    }

    private static void searchRange(
            Node node, double minX, double maxX, double minY, double maxY, List<Integer> out) {
        if (node == null) return;
        var p = node.point;
        if (p.x() >= minX && p.x() <= maxX && p.y() >= minY && p.y() <= maxY) {
            out.add(p.nodeId());
        }
        double val = node.axis == 0 ? p.x() : p.y();
        double lo = node.axis == 0 ? minX : minY;
        double hi = node.axis == 0 ? maxX : maxY;
        if (lo <= val) searchRange(node.left, minX, maxX, minY, maxY, out);
        if (hi >= val) searchRange(node.right, minX, maxX, minY, maxY, out);
    }

    private static int verify(
            Node node, double minX, double maxX, double minY, double maxY, int depth) {
        if (node == null) return 0;
        var p = node.point;
        if (p.x() < minX || p.x() > maxX || p.y() < minY || p.y() > maxY) {
            throw new IllegalStateException("KD-Tree bounding invariant dilanggar pada node " + p.nodeId());
        }
        int axis = depth & 1;
        if (node.axis != axis) throw new IllegalStateException("Axis KD-Tree salah");
        if (axis == 0) {
            return 1 + verify(node.left, minX, p.x(), minY, maxY, depth + 1)
                     + verify(node.right, p.x(), maxX, minY, maxY, depth + 1);
        } else {
            return 1 + verify(node.left, minX, maxX, minY, p.y(), depth + 1)
                     + verify(node.right, minX, maxX, p.y(), maxY, depth + 1);
        }
    }
}
