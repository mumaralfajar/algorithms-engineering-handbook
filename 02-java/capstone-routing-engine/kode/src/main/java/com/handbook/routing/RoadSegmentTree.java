package com.handbook.routing;

/**
 * Segment Tree dengan Lazy Propagation untuk memantau kepadatan (congestion delay)
 * segmen jalan secara dinamis dalam O(log n).
 */
public final class RoadSegmentTree {
    private final int n;
    private final long[] sum;
    private final long[] peak;
    private final long[] lazy;

    public RoadSegmentTree(long[] initialDelays) {
        if (initialDelays == null || initialDelays.length == 0) {
            throw new IllegalArgumentException("initialDelays tidak boleh kosong");
        }
        this.n = initialDelays.length;
        this.sum = new long[4 * n];
        this.peak = new long[4 * n];
        this.lazy = new long[4 * n];
        build(1, 0, n - 1, initialDelays);
    }

    public void addCongestionRange(int left, int right, long delta) {
        validateRange(left, right);
        addRange(1, 0, n - 1, left, right, delta);
    }

    public long queryTotalCongestion(int left, int right) {
        validateRange(left, right);
        return querySum(1, 0, n - 1, left, right);
    }

    public long queryPeakCongestion(int left, int right) {
        validateRange(left, right);
        return queryPeak(1, 0, n - 1, left, right);
    }

    private void build(int node, int start, int end, long[] arr) {
        if (start == end) {
            sum[node] = arr[start];
            peak[node] = arr[start];
            return;
        }
        int mid = start + ((end - start) >>> 1);
        build(node * 2, start, mid, arr);
        build(node * 2 + 1, mid + 1, end, arr);
        pull(node);
    }

    private void apply(int node, int start, int end, long delta) {
        sum[node] += delta * (end - start + 1);
        peak[node] += delta;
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
        peak[node] = Math.max(peak[node * 2], peak[node * 2 + 1]);
    }

    private void addRange(int node, int start, int end, int ql, int qr, long delta) {
        if (ql <= start && end <= qr) {
            apply(node, start, end, delta);
            return;
        }
        push(node, start, end);
        int mid = start + ((end - start) >>> 1);
        if (ql <= mid) addRange(node * 2, start, mid, ql, qr, delta);
        if (qr > mid) addRange(node * 2 + 1, mid + 1, end, ql, qr, delta);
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

    private long queryPeak(int node, int start, int end, int ql, int qr) {
        if (ql <= start && end <= qr) return peak[node];
        push(node, start, end);
        int mid = start + ((end - start) >>> 1);
        long res = Long.MIN_VALUE;
        if (ql <= mid) res = Math.max(res, queryPeak(node * 2, start, mid, ql, qr));
        if (qr > mid) res = Math.max(res, queryPeak(node * 2 + 1, mid + 1, end, ql, qr));
        return res;
    }

    private void validateRange(int left, int right) {
        if (left < 0 || right >= n || left > right) {
            throw new IndexOutOfBoundsException("Rentang segmen tidak valid");
        }
    }
}
