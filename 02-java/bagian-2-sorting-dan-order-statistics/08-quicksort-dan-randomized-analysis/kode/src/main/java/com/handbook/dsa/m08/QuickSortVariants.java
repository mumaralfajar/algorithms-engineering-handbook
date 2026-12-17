package com.handbook.dsa.m08;

import java.util.Random;

public final class QuickSortVariants {
    private QuickSortVariants() {}

    public static void quickSortLomuto(int[] a, long seed) {
        if (a.length <= 1) return;
        lomutoSort(a, 0, a.length - 1, new Random(seed));
    }

    private static void lomutoSort(int[] a, int lo, int hi, Random rng) {
        while (lo < hi) {
            int pIdx = lo + rng.nextInt(hi - lo + 1);
            swap(a, pIdx, hi);
            int pivot = a[hi];
            int i = lo - 1;
            for (int j = lo; j < hi; j++) {
                if (a[j] <= pivot) {
                    i++;
                    swap(a, i, j);
                }
            }
            int q = i + 1;
            swap(a, q, hi);
            if (q - lo < hi - q) {
                lomutoSort(a, lo, q - 1, rng);
                lo = q + 1;
            } else {
                lomutoSort(a, q + 1, hi, rng);
                hi = q - 1;
            }
        }
    }

    public static void quickSortHoare(int[] a, long seed) {
        if (a.length <= 1) return;
        hoareSort(a, 0, a.length - 1, new Random(seed));
    }

    private static void hoareSort(int[] a, int lo, int hi, Random rng) {
        while (lo < hi) {
            int pivot = a[lo + rng.nextInt(hi - lo + 1)];
            int i = lo - 1, j = hi + 1, split;
            while (true) {
                do { i++; } while (a[i] < pivot);
                do { j--; } while (a[j] > pivot);
                if (i >= j) { split = j; break; }
                swap(a, i, j);
            }
            if (split - lo < hi - split) {
                hoareSort(a, lo, split, rng);
                lo = split + 1;
            } else {
                hoareSort(a, split + 1, hi, rng);
                hi = split;
            }
        }
    }

    public static long quickSort3Way(int[] a, long seed) {
        if (a.length <= 1) return 0;
        long[] cmp = new long[1];
        sort3Way(a, 0, a.length - 1, new Random(seed), cmp);
        return cmp[0];
    }

    private static void sort3Way(int[] a, int lo, int hi, Random rng, long[] cmp) {
        if (lo >= hi) return;
        int pIdx = lo + rng.nextInt(hi - lo + 1);
        swap(a, lo, pIdx);
        int pivot = a[lo];
        int lt = lo, i = lo + 1, gt = hi;
        while (i <= gt) {
            cmp[0]++;
            if (a[i] < pivot) swap(a, lt++, i++);
            else if (a[i] > pivot) swap(a, i, gt--);
            else i++;
        }
        sort3Way(a, lo, lt - 1, rng, cmp);
        sort3Way(a, gt + 1, hi, rng, cmp);
    }

    /**
     * Yaroslavskiy Dual-Pivot Quicksort (dasar Arrays.sort(int[]) di JDK):
     * mempartisi dengan 2 pivot p1 <= p2 menjadi [< p1 | p1..p2 | > p2] dalam 1 scan memori.
     */
    public static void dualPivotQuickSort(int[] a) {
        if (a.length <= 1) return;
        dualPivot(a, 0, a.length - 1);
    }

    private static void dualPivot(int[] a, int lo, int hi) {
        if (hi - lo < 16) {
            insertionSort(a, lo, hi);
            return;
        }
        if (a[lo] > a[hi]) swap(a, lo, hi);
        int p1 = a[lo];
        int p2 = a[hi];

        int lt = lo + 1;
        int gt = hi - 1;
        int k = lt;

        while (k <= gt) {
            if (a[k] < p1) {
                swap(a, k++, lt++);
            } else if (a[k] > p2) {
                while (k < gt && a[gt] > p2) gt--;
                swap(a, k, gt--);
                if (a[k] < p1) {
                    swap(a, k, lt++);
                }
                k++;
            } else {
                k++;
            }
        }
        swap(a, lo, --lt);
        swap(a, hi, ++gt);

        dualPivot(a, lo, lt - 1);
        if (p1 < p2) dualPivot(a, lt + 1, gt - 1);
        dualPivot(a, gt + 1, hi);
    }

    private static void insertionSort(int[] a, int lo, int hi) {
        for (int j = lo + 1; j <= hi; j++) {
            int key = a[j];
            int i = j - 1;
            while (i >= lo && a[i] > key) { a[i + 1] = a[i]; i--; }
            a[i + 1] = key;
        }
    }

    private static void swap(int[] a, int i, int j) {
        int t = a[i]; a[i] = a[j]; a[j] = t;
    }
}
