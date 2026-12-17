package com.handbook.dsa.jvmperf;

import java.util.Arrays;

/**
 * Kernel optimasi JVM & memory layout:
 * 1. Perbandingan Array-of-Objects (AoO) vs Structure-of-Arrays (SoA)
 * 2. Zero-allocation CSV integer parser di atas CharSequence
 * 3. IntArrayBuffer primitif untuk menghindari boxing Integer
 * 4. Volatile sink untuk mencegah Dead-Code Elimination (DCE)
 */
public final class JvmPerfKernels {
    private static volatile long blackholeSinkValue;

    public record PointObj(double x, double y) {}

    public record PointsSoA(double[] xs, double[] ys) {
        public PointsSoA {
            if (xs.length != ys.length) {
                throw new IllegalArgumentException("xs dan ys harus memiliki panjang yang sama.");
            }
        }
    }

    private JvmPerfKernels() {}

    /**
     * Array-of-Objects: setiap PointObj memiliki object header 12-16 byte dan pointer indirection.
     */
    public static double sumSquaredDistancesAoO(PointObj[] points, double ox, double oy) {
        double sum = 0.0;
        for (PointObj p : points) {
            double dx = p.x() - ox;
            double dy = p.y() - oy;
            sum += dx * dx + dy * dy;
        }
        return sum;
    }

    /**
     * Structure-of-Arrays: tata letak primitif kontigu ramah CPU cache line & auto-vectorization.
     */
    public static double sumSquaredDistancesSoA(PointsSoA points, double ox, double oy) {
        double[] xs = points.xs();
        double[] ys = points.ys();
        double sum = 0.0;
        for (int i = 0; i < xs.length; i++) {
            double dx = xs[i] - ox;
            double dy = ys[i] - oy;
            sum += dx * dx + dy * dy;
        }
        return sum;
    }

    /**
     * Menjumlahkan bilangan bulat bertanda yang dipisahkan koma tanpa alokasi String.split.
     */
    public static long parseAndSumCsvZeroAlloc(CharSequence csv) {
        if (csv == null || csv.isEmpty()) {
            return 0L;
        }
        long total = 0L;
        int n = csv.length();
        int i = 0;
        while (i < n) {
            while (i < n && (csv.charAt(i) == ' ' || csv.charAt(i) == ',')) {
                i++;
            }
            if (i >= n) {
                break;
            }
            boolean negative = false;
            if (csv.charAt(i) == '-') {
                negative = true;
                i++;
            } else if (csv.charAt(i) == '+') {
                i++;
            }
            long value = 0L;
            boolean hasDigit = false;
            while (i < n) {
                char c = csv.charAt(i);
                if (c >= '0' && c <= '9') {
                    value = value * 10L + (c - '0');
                    hasDigit = true;
                    i++;
                } else if (c == ',' || c == ' ') {
                    break;
                } else {
                    throw new IllegalArgumentException("Karakter tidak valid pada CSV: " + c);
                }
            }
            if (!hasDigit) {
                throw new IllegalArgumentException("Token angka tidak valid pada CSV.");
            }
            total += negative ? -value : value;
        }
        return total;
    }

    public static void blackholeSink(long value) {
        blackholeSinkValue = value;
    }

    public static long lastBlackholeValue() {
        return blackholeSinkValue;
    }

    /**
     * Buffer dinamis berbasis int[] primitif untuk menghindari boxing ArrayList<Integer>.
     */
    public static final class IntArrayBuffer {
        private int[] data;
        private int size;

        public IntArrayBuffer(int initialCapacity) {
            if (initialCapacity < 1) {
                throw new IllegalArgumentException("initialCapacity harus >= 1.");
            }
            this.data = new int[initialCapacity];
        }

        public void add(int value) {
            if (size == data.length) {
                data = Arrays.copyOf(data, data.length * 2);
            }
            data[size++] = value;
        }

        public int get(int index) {
            if (index < 0 || index >= size) {
                throw new IndexOutOfBoundsException(index);
            }
            return data[index];
        }

        public int size() {
            return size;
        }

        public long sum() {
            long s = 0L;
            for (int i = 0; i < size; i++) {
                s += data[i];
            }
            return s;
        }
    }
}
