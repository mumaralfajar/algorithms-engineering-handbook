package com.handbook.dsa.m17;

public final class LazySegmentTree {
    private final int n;
    private final long[] sum;
    private final long[] max;
    private final long[] lazy;

    public LazySegmentTree(long[] initial) {
        if (initial == null || initial.length == 0) {
            throw new IllegalArgumentException("Array awal tidak boleh kosong");
        }
        this.n = initial.length;
        this.sum = new long[4 * n];
        this.max = new long[4 * n];
        this.lazy = new long[4 * n];
        build(1, 0, n - 1, initial);
    }

    public int length() {
        return n;
    }

    public void rangeAdd(int left, int right, long delta) {
        validateRange(left, right);
        rangeAdd(1, 0, n - 1, left, right, delta);
    }

    public long querySum(int left, int right) {
        validateRange(left, right);
        return querySum(1, 0, n - 1, left, right);
    }

    public long queryMax(int left, int right) {
        validateRange(left, right);
        return queryMax(1, 0, n - 1, left, right);
    }

    private void build(int node, int start, int end, long[] initial) {
        if (start == end) {
            sum[node] = initial[start];
            max[node] = initial[start];
            return;
        }
        int mid = start + ((end - start) >>> 1);
        build(node * 2, start, mid, initial);
        build(node * 2 + 1, mid + 1, end, initial);
        pull(node);
    }

    private void apply(int node, int start, int end, long delta) {
        sum[node] += delta * (end - start + 1);
        max[node] += delta;
        lazy[node] += delta;
    }

    private void push(int node, int start, int end) {
        long tag = lazy[node];
        if (tag == 0 || start == end) return;
        int mid = start + ((end - start) >>> 1);
        apply(node * 2, start, mid, tag);
        apply(node * 2 + 1, mid + 1, end, tag);
        lazy[node] = 0;
    }

    private void pull(int node) {
        sum[node] = sum[node * 2] + sum[node * 2 + 1];
        max[node] = Math.max(max[node * 2], max[node * 2 + 1]);
    }

    private void rangeAdd(int node, int start, int end, int ql, int qr, long delta) {
        if (ql <= start && end <= qr) {
            apply(node, start, end, delta);
            return;
        }
        push(node, start, end);
        int mid = start + ((end - start) >>> 1);
        if (ql <= mid) rangeAdd(node * 2, start, mid, ql, qr, delta);
        if (qr > mid) rangeAdd(node * 2 + 1, mid + 1, end, ql, qr, delta);
        pull(node);
    }

    private long querySum(int node, int start, int end, int ql, int qr) {
        if (ql <= start && end <= qr) return sum[node];
        push(node, start, end);
        int mid = start + ((end - start) >>> 1);
        long res = 0;
        if (ql <= mid) res += querySum(node * 2, start, mid, ql, qr);
        if (qr > mid) res += querySum(node * 2 + 1, mid + 1, end, ql, qr);
        return res;
    }

    private long queryMax(int node, int start, int end, int ql, int qr) {
        if (ql <= start && end <= qr) return max[node];
        push(node, start, end);
        int mid = start + ((end - start) >>> 1);
        long res = Long.MIN_VALUE;
        if (ql <= mid) res = Math.max(res, queryMax(node * 2, start, mid, ql, qr));
        if (qr > mid) res = Math.max(res, queryMax(node * 2 + 1, mid + 1, end, ql, qr));
        return res;
    }

    private void validateRange(int left, int right) {
        if (left < 0 || right >= n || left > right) {
            throw new IndexOutOfBoundsException("Rentang tidak valid: [" + left + ", " + right + "]");
        }
    }
}
