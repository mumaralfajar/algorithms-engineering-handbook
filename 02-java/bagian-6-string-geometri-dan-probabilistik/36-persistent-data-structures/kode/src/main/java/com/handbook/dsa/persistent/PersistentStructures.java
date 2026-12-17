package com.handbook.dsa.persistent;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.NoSuchElementException;

public final class PersistentStructures {
    private PersistentStructures() {}

    /**
     * Persistent Segment Tree berbasis array primitif dinamis (nol boxing).
     * Setiap update membuat versi baru dengan mengalokasikan O(log N) simpul baru.
     */
    public static final class PersistentSegmentTree {
        private final int n;
        private long[] sums;
        private int[] lefts;
        private int[] rights;
        private int nodeCount;
        private final List<Integer> roots = new ArrayList<>();

        public PersistentSegmentTree(long[] initial) {
            if (initial.length == 0) {
                throw new IllegalArgumentException("Array awal tidak boleh kosong.");
            }
            this.n = initial.length;
            int cap = Math.max(64, n * 4);
            this.sums = new long[cap];
            this.lefts = new int[cap];
            this.rights = new int[cap];
            roots.add(build(initial, 0, n - 1));
        }

        public int versionCount() { return roots.size(); }
        public int totalNodes() { return nodeCount; }

        public int update(int baseVersion, int index, long newValue) {
            validateVersion(baseVersion);
            if (index < 0 || index >= n) throw new IndexOutOfBoundsException(index);
            int newRoot = updateNode(roots.get(baseVersion), 0, n - 1, index, newValue);
            roots.add(newRoot);
            return roots.size() - 1;
        }

        public long rangeSum(int version, int left, int right) {
            validateVersion(version);
            if (left < 0 || right >= n || left > right) {
                throw new IllegalArgumentException("Range tidak valid.");
            }
            return queryNode(roots.get(version), 0, n - 1, left, right);
        }

        private int allocNode(long sum, int left, int right) {
            if (nodeCount == sums.length) {
                int newCap = sums.length * 2;
                sums = Arrays.copyOf(sums, newCap);
                lefts = Arrays.copyOf(lefts, newCap);
                rights = Arrays.copyOf(rights, newCap);
            }
            int idx = nodeCount++;
            sums[idx] = sum;
            lefts[idx] = left;
            rights[idx] = right;
            return idx;
        }

        private int build(long[] initial, int l, int r) {
            if (l == r) {
                return allocNode(initial[l], -1, -1);
            }
            int mid = l + ((r - l) >>> 1);
            int lc = build(initial, l, mid);
            int rc = build(initial, mid + 1, r);
            return allocNode(sums[lc] + sums[rc], lc, rc);
        }

        private int updateNode(int nodeIdx, int l, int r, int targetIdx, long newValue) {
            if (l == r) {
                return allocNode(newValue, -1, -1);
            }
            int mid = l + ((r - l) >>> 1);
            int lc = lefts[nodeIdx];
            int rc = rights[nodeIdx];
            if (targetIdx <= mid) {
                lc = updateNode(lc, l, mid, targetIdx, newValue);
            } else {
                rc = updateNode(rc, mid + 1, r, targetIdx, newValue);
            }
            return allocNode(sums[lc] + sums[rc], lc, rc);
        }

        private long queryNode(int nodeIdx, int l, int r, int ql, int qr) {
            if (ql <= l && r <= qr) return sums[nodeIdx];
            int mid = l + ((r - l) >>> 1);
            long total = 0;
            if (ql <= mid) total += queryNode(lefts[nodeIdx], l, mid, ql, qr);
            if (qr > mid) total += queryNode(rights[nodeIdx], mid + 1, r, ql, qr);
            return total;
        }

        private void validateVersion(int version) {
            if (version < 0 || version >= roots.size()) {
                throw new IndexOutOfBoundsException("Version: " + version);
            }
        }
    }

    public static final class PersistentStack<T> {
        private static final PersistentStack<?> EMPTY = new PersistentStack<>(null, null, 0);

        private final T head;
        private final PersistentStack<T> tail;
        private final int size;

        private PersistentStack(T head, PersistentStack<T> tail, int size) {
            this.head = head;
            this.tail = tail;
            this.size = size;
        }

        @SuppressWarnings("unchecked")
        public static <T> PersistentStack<T> empty() {
            return (PersistentStack<T>) EMPTY;
        }

        public int size() { return size; }
        public boolean isEmpty() { return size == 0; }
        public PersistentStack<T> tail() { return tail; }

        public PersistentStack<T> push(T value) {
            return new PersistentStack<>(value, this, size + 1);
        }

        public PersistentStack<T> pop() {
            if (size == 0) throw new NoSuchElementException("Stack kosong.");
            return tail;
        }

        public T peek() {
            if (size == 0) throw new NoSuchElementException("Stack kosong.");
            return head;
        }
    }
}
