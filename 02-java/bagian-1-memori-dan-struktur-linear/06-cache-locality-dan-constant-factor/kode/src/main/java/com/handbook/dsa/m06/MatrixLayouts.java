package com.handbook.dsa.m06;

public final class MatrixLayouts {
    public record ParticleRecord(double x, double y, double z, double mass, int active) {}

    public static final class ParticleSoA {
        public final double[] x;
        public final double[] y;
        public final double[] z;
        public final double[] mass;
        public final int[] active;

        public ParticleSoA(int count) {
            this.x = new double[count];
            this.y = new double[count];
            this.z = new double[count];
            this.mass = new double[count];
            this.active = new int[count];
        }
    }

    private MatrixLayouts() {}

    public static long sumRowMajor(int[] matrix, int rows, int cols) {
        long sum = 0;
        for (int r = 0; r < rows; r++) {
            int rowOff = r * cols;
            for (int c = 0; c < cols; c++) {
                sum += matrix[rowOff + c];
            }
        }
        return sum;
    }

    public static long sumColumnMajor(int[] matrix, int rows, int cols) {
        long sum = 0;
        for (int c = 0; c < cols; c++) {
            for (int r = 0; r < rows; r++) {
                sum += matrix[r * cols + c];
            }
        }
        return sum;
    }

    public static void blockedTranspose(int[] src, int[] dst, int n, int blockSize) {
        for (int r0 = 0; r0 < n; r0 += blockSize) {
            int rMax = Math.min(r0 + blockSize, n);
            for (int c0 = 0; c0 < n; c0 += blockSize) {
                int cMax = Math.min(c0 + blockSize, n);
                for (int r = r0; r < rMax; r++) {
                    int srcOff = r * n;
                    for (int c = c0; c < cMax; c++) {
                        dst[c * n + r] = src[srcOff + c];
                    }
                }
            }
        }
    }

    public static double sumActiveX_AoS(ParticleRecord[] items) {
        double sum = 0;
        for (ParticleRecord p : items) {
            if (p.active() == 1) sum += p.x();
        }
        return sum;
    }

    public static double sumActiveX_SoA(ParticleSoA soa) {
        double sum = 0;
        int[] active = soa.active;
        double[] x = soa.x;
        for (int i = 0; i < active.length; i++) {
            if (active[i] == 1) sum += x[i];
        }
        return sum;
    }

    public static long reuseBufferPrefixSum(int[] input, int[] scratch) {
        if (scratch.length < input.length) throw new IllegalArgumentException("Scratch terlalu kecil.");
        long total = 0;
        int running = 0;
        for (int i = 0; i < input.length; i++) {
            running += input[i];
            scratch[i] = running;
            total += scratch[i];
        }
        return total;
    }
}
