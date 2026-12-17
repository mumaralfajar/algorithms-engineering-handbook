package com.handbook.dsa.m17;

public final class FenwickTree {
    private final long[] bit;
    private final int length;

    public FenwickTree(int length) {
        if (length < 1) throw new IllegalArgumentException("length >= 1");
        this.length = length;
        this.bit = new long[length + 1];
    }

    public FenwickTree(long[] initial) {
        this(initial.length);
        for (int i = 0; i < initial.length; i++) {
            bit[i + 1] += initial[i];
            int parent = (i + 1) + ((i + 1) & -(i + 1));
            if (parent <= length) {
                bit[parent] += bit[i + 1];
            }
        }
    }

    public void add(int zeroBasedIndex, long delta) {
        if (zeroBasedIndex < 0 || zeroBasedIndex >= length) {
            throw new IndexOutOfBoundsException(zeroBasedIndex);
        }
        for (int i = zeroBasedIndex + 1; i <= length; i += i & -i) {
            bit[i] += delta;
        }
    }

    public long prefixSum(int zeroBasedInclusiveEnd) {
        if (zeroBasedInclusiveEnd < 0 || zeroBasedInclusiveEnd >= length) {
            throw new IndexOutOfBoundsException(zeroBasedInclusiveEnd);
        }
        long sum = 0;
        for (int i = zeroBasedInclusiveEnd + 1; i > 0; i -= i & -i) {
            sum += bit[i];
        }
        return sum;
    }

    public long rangeSum(int left, int right) {
        if (left < 0 || right >= length || left > right) {
            throw new IndexOutOfBoundsException("Rentang tidak valid");
        }
        return prefixSum(right) - (left == 0 ? 0 : prefixSum(left - 1));
    }

    public int lowerBoundPrefix(long target) {
        if (target <= 0) return 0;
        int idx = 0;
        long acc = 0;
        int maxBit = 1;
        while ((maxBit << 1) <= length) maxBit <<= 1;

        for (int step = maxBit; step > 0; step >>= 1) {
            int next = idx + step;
            if (next <= length && acc + bit[next] < target) {
                acc += bit[next];
                idx = next;
            }
        }
        return idx;
    }
}
