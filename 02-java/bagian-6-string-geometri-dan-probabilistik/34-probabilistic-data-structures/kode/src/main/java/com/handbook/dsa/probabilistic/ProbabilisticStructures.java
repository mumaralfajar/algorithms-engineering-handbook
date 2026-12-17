package com.handbook.dsa.probabilistic;

import java.nio.charset.StandardCharsets;

public final class ProbabilisticStructures {
    private ProbabilisticStructures() {}

    static long[] hashPair(String key) {
        byte[] bytes = key.getBytes(StandardCharsets.UTF_8);
        long h1 = 0xcbf29ce484222325L;
        for (byte b : bytes) {
            h1 ^= (b & 0xffL);
            h1 *= 0x100000001b3L;
        }
        long h2 = splitMix64(h1 ^ 0x9E3779B97F4A7C15L);
        return new long[] {h1, h2 | 1L};
    }

    static long splitMix64(long x) {
        x += 0x9E3779B97F4A7C15L;
        x = (x ^ (x >>> 30)) * 0xBF58476D1CE4E5B9L;
        x = (x ^ (x >>> 27)) * 0x94D049BB133111EBL;
        return x ^ (x >>> 31);
    }

    public static final class BloomFilter {
        private final long[] bits;
        private final int bitCount;
        private final int hashCount;

        public BloomFilter(int expectedItems, double targetFalsePositiveRate) {
            if (expectedItems <= 0) throw new IllegalArgumentException("expectedItems <= 0");
            if (targetFalsePositiveRate <= 0.0 || targetFalsePositiveRate >= 1.0) {
                throw new IllegalArgumentException("targetFPR out of range");
            }
            double ln2 = Math.log(2.0);
            int m = (int) Math.ceil(
                    -expectedItems * Math.log(targetFalsePositiveRate) / (ln2 * ln2));
            m = Math.max(64, m);
            int k = Math.max(1, (int) Math.round(((double) m / expectedItems) * ln2));

            this.bitCount = m;
            this.hashCount = k;
            this.bits = new long[(m + 63) / 64];
        }

        public int bitCount() {
            return bitCount;
        }

        public int hashCount() {
            return hashCount;
        }

        public void add(String item) {
            long[] pair = hashPair(item);
            long h1 = pair[0];
            long h2 = pair[1];
            for (int i = 0; i < hashCount; i++) {
                long combined = h1 + (long) i * h2;
                int bitIdx = (int) Long.remainderUnsigned(combined, bitCount);
                bits[bitIdx >>> 6] |= 1L << (bitIdx & 63);
            }
        }

        public boolean mightContain(String item) {
            long[] pair = hashPair(item);
            long h1 = pair[0];
            long h2 = pair[1];
            for (int i = 0; i < hashCount; i++) {
                long combined = h1 + (long) i * h2;
                int bitIdx = (int) Long.remainderUnsigned(combined, bitCount);
                if ((bits[bitIdx >>> 6] & (1L << (bitIdx & 63))) == 0L) {
                    return false;
                }
            }
            return true;
        }
    }

    public static final class CountMinSketch {
        private final long[] table;
        private final int width;
        private final int depth;

        public CountMinSketch(double epsilon, double delta) {
            if (epsilon <= 0.0 || epsilon >= 1.0) throw new IllegalArgumentException("epsilon");
            if (delta <= 0.0 || delta >= 1.0) throw new IllegalArgumentException("delta");
            this.width = (int) Math.ceil(Math.E / epsilon);
            this.depth = (int) Math.ceil(Math.log(1.0 / delta));
            this.table = new long[width * depth];
        }

        public void add(String key, long count) {
            if (count < 0) throw new IllegalArgumentException("count < 0");
            long[] pair = hashPair(key);
            long h1 = pair[0];
            long h2 = pair[1];
            for (int row = 0; row < depth; row++) {
                long h = splitMix64(h1 + (long) row * h2);
                int col = (int) Long.remainderUnsigned(h, width);
                table[row * width + col] += count;
            }
        }

        public long estimate(String key) {
            long[] pair = hashPair(key);
            long h1 = pair[0];
            long h2 = pair[1];
            long min = Long.MAX_VALUE;
            for (int row = 0; row < depth; row++) {
                long h = splitMix64(h1 + (long) row * h2);
                int col = (int) Long.remainderUnsigned(h, width);
                long val = table[row * width + col];
                if (val < min) min = val;
            }
            return min;
        }
    }

    public static final class HyperLogLog {
        private final int p;
        private final int m;
        private final byte[] registers;

        public HyperLogLog(int precision) {
            if (precision < 4 || precision > 16) {
                throw new IllegalArgumentException("precision out of [4, 16]");
            }
            this.p = precision;
            this.m = 1 << precision;
            this.registers = new byte[m];
        }

        public void add(String item) {
            long[] pair = hashPair(item);
            long hash = splitMix64(pair[0]);
            int idx = (int) (hash >>> (64 - p));
            long w = hash << p;
            int leadingZeros = (w == 0L) ? (64 - p) : Long.numberOfLeadingZeros(w);
            byte rank = (byte) (leadingZeros + 1);
            if (rank > registers[idx]) {
                registers[idx] = rank;
            }
        }

        public double estimateCardinality() {
            double alpha = switch (m) {
                case 16 -> 0.673;
                case 32 -> 0.697;
                case 64 -> 0.709;
                default -> 0.7213 / (1.0 + 1.079 / m);
            };
            double sum = 0.0;
            int zeros = 0;
            for (int i = 0; i < m; i++) {
                int r = registers[i] & 0xff;
                if (r == 0) zeros++;
                sum += Math.pow(2.0, -r);
            }
            double raw = alpha * m * m / sum;
            if (raw <= 2.5 * m && zeros > 0) {
                return m * Math.log((double) m / zeros);
            }
            return raw;
        }
    }
}
