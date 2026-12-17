package com.handbook.dsa.parallel;

import java.util.Arrays;
import java.util.Optional;
import java.util.concurrent.ForkJoinPool;
import java.util.concurrent.RecursiveAction;
import java.util.concurrent.atomic.AtomicReference;

/**
 * Algoritma paralel dan struktur data lock-free:
 * 1. Parallel Merge Sort berbasis ForkJoinPool (RecursiveAction)
 * 2. Treiber Lock-Free Stack menggunakan CAS (AtomicReference)
 */
public final class ParallelAndLockFree {

    private ParallelAndLockFree() {}

    /**
     * Mengurutkan array secara paralel menggunakan ForkJoinPool.
     */
    public static void parallelMergeSort(int[] data, int threshold) {
        if (data == null) {
            throw new IllegalArgumentException("Array tidak boleh null.");
        }
        if (threshold <= 0) {
            throw new IllegalArgumentException("Threshold harus > 0.");
        }
        if (data.length <= 1) {
            return;
        }
        int[] aux = new int[data.length];
        ForkJoinPool.commonPool().invoke(new MergeSortTask(data, aux, 0, data.length, threshold));
    }

    private static final class MergeSortTask extends RecursiveAction {
        private static final long serialVersionUID = 1L;
        private final int[] data;
        private final int[] aux;
        private final int left;
        private final int right;
        private final int threshold;

        MergeSortTask(int[] data, int[] aux, int left, int right, int threshold) {
            this.data = data;
            this.aux = aux;
            this.left = left;
            this.right = right;
            this.threshold = threshold;
        }

        @Override
        protected void compute() {
            int len = right - left;
            if (len <= threshold) {
                Arrays.sort(data, left, right);
                return;
            }
            int mid = left + (len >>> 1);
            MergeSortTask leftTask = new MergeSortTask(data, aux, left, mid, threshold);
            MergeSortTask rightTask = new MergeSortTask(data, aux, mid, right, threshold);
            invokeAll(leftTask, rightTask);
            merge(data, aux, left, mid, right);
        }

        private static void merge(int[] data, int[] aux, int left, int mid, int right) {
            System.arraycopy(data, left, aux, left, right - left);
            int i = left;
            int j = mid;
            int k = left;
            while (i < mid && j < right) {
                if (aux[i] <= aux[j]) {
                    data[k++] = aux[i++];
                } else {
                    data[k++] = aux[j++];
                }
            }
            while (i < mid) {
                data[k++] = aux[i++];
            }
            while (j < right) {
                data[k++] = aux[j++];
            }
        }
    }

    /**
     * Treiber Lock-Free Stack berbasis Compare-And-Swap (AtomicReference).
     */
    public static final class TreiberStack<T> {
        private record Node<T>(T value, Node<T> next) {}

        private final AtomicReference<Node<T>> head = new AtomicReference<>();

        public void push(T value) {
            while (true) {
                Node<T> currentHead = head.get();
                Node<T> newHead = new Node<>(value, currentHead);
                if (head.compareAndSet(currentHead, newHead)) {
                    return;
                }
            }
        }

        public Optional<T> pop() {
            while (true) {
                Node<T> currentHead = head.get();
                if (currentHead == null) {
                    return Optional.empty();
                }
                if (head.compareAndSet(currentHead, currentHead.next())) {
                    return Optional.ofNullable(currentHead.value());
                }
            }
        }

        public boolean isEmpty() {
            return head.get() == null;
        }
    }
}
