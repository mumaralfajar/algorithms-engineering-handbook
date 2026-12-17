package com.handbook.dsa.m01;

import java.util.List;

/**
 * Perbandingan representasi memori di JVM 64-bit (Compressed OOPs):
 * - int[] kontigu (4 byte/elemen) vs List<Integer> (4 byte ref + 16 byte boxed Integer = 20+ byte/elemen)
 * - flat double[] (24 byte/titik) vs record Point3D[] (4 byte ref + 40 byte object = 44 byte/titik).
 */
public final class MemoryLayouts {
    public record Point3D(double x, double y, double z) {}

    private MemoryLayouts() {}

    public static long estimateIntArrayBytes(int n) {
        return align8(16L + 4L * n);
    }

    public static long estimateBoxedIntegerArrayBytes(int n) {
        // Array ref (4B * n + 16B header) + n objek Integer terpisah (masing-masing 12B header + 4B int = 16B)
        return align8(16L + 4L * n) + 16L * n;
    }

    public static long estimateFlatPoint3DBytes(int n) {
        return align8(16L + 24L * n);
    }

    public static long estimatePoint3DRecordArrayBytes(int n) {
        // Array ref (16B + 4B * n) + n objek Point3D (12B header + 24B fields = 36B -> aligned 40B)
        return align8(16L + 4L * n) + 40L * n;
    }

    public static double sumZFlat(double[] xyzFlat) {
        double sum = 0;
        for (int i = 2; i < xyzFlat.length; i += 3) {
            sum += xyzFlat[i];
        }
        return sum;
    }

    public static double sumZRecords(Point3D[] points) {
        double sum = 0;
        for (Point3D p : points) {
            sum += p.z();
        }
        return sum;
    }

    public static long sumPrimitiveArray(int[] arr) {
        long sum = 0;
        for (int v : arr) {
            sum += v;
        }
        return sum;
    }

    public static long sumBoxedList(List<Integer> list) {
        long sum = 0;
        for (int v : list) {
            sum += v;
        }
        return sum;
    }

    private static long align8(long bytes) {
        return (bytes + 7L) & ~7L;
    }
}
