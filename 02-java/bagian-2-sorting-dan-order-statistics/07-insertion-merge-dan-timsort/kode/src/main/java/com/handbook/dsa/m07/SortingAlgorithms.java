package com.handbook.dsa.m07;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

public final class SortingAlgorithms {
    private static final int INSERTION_CUTOFF = 16;

    private SortingAlgorithms() {}

    public static <T> void insertionSort(T[] arr, int lo, int hi, Comparator<? super T> cmp) {
        for (int j = lo + 1; j < hi; j++) {
            T key = arr[j];
            int i = j - 1;
            while (i >= lo && cmp.compare(arr[i], key) > 0) {
                arr[i + 1] = arr[i];
                i--;
            }
            arr[i + 1] = key;
        }
    }

    public static <T> void mergeSort(T[] arr, Comparator<? super T> cmp) {
        if (arr.length <= 1) return;
        @SuppressWarnings("unchecked")
        T[] scratch = (T[]) new Object[arr.length];
        mergeSortRange(arr, 0, arr.length, scratch, cmp);
    }

    private static <T> void mergeSortRange(T[] arr, int lo, int hi, T[] scratch, Comparator<? super T> cmp) {
        int len = hi - lo;
        if (len <= INSERTION_CUTOFF) {
            insertionSort(arr, lo, hi, cmp);
            return;
        }
        int mid = lo + (len >>> 1);
        mergeSortRange(arr, lo, mid, scratch, cmp);
        mergeSortRange(arr, mid, hi, scratch, cmp);
        if (cmp.compare(arr[mid - 1], arr[mid]) <= 0) return;
        mergeRuns(arr, lo, mid, hi, scratch, cmp);
    }

    private static <T> void mergeRuns(T[] arr, int lo, int mid, int hi, T[] scratch, Comparator<? super T> cmp) {
        int leftLen = mid - lo;
        System.arraycopy(arr, lo, scratch, 0, leftLen);
        int i = 0, j = mid, k = lo;
        while (i < leftLen && j < hi) {
            if (cmp.compare(scratch[i], arr[j]) <= 0) {
                arr[k++] = scratch[i++];
            } else {
                arr[k++] = arr[j++];
            }
        }
        if (i < leftLen) {
            System.arraycopy(scratch, i, arr, k, leftLen - i);
        }
    }

    public static <T> void miniTimSort(T[] arr, Comparator<? super T> cmp) {
        int n = arr.length;
        if (n < 2) return;
        if (n <= 32) {
            insertionSort(arr, 0, n, cmp);
            return;
        }
        int minRun = computeMinRun(n);
        List<int[]> runs = new ArrayList<>();
        @SuppressWarnings("unchecked")
        T[] scratch = (T[]) new Object[n];

        int lo = 0;
        while (lo < n) {
            int runLen = countRunAndMakeAscending(arr, lo, n, cmp);
            if (runLen < minRun) {
                int force = Math.min(minRun, n - lo);
                insertionSort(arr, lo, lo + force, cmp);
                runLen = force;
            }
            runs.add(new int[] { lo, runLen });
            lo += runLen;

            while (runs.size() >= 2) {
                int m = runs.size();
                if (m >= 3 && runs.get(m - 3)[1] <= runs.get(m - 2)[1] + runs.get(m - 1)[1]) {
                    int idx = runs.get(m - 3)[1] < runs.get(m - 1)[1] ? m - 3 : m - 2;
                    mergeAdjacent(arr, runs, idx, scratch, cmp);
                } else if (runs.get(m - 2)[1] <= runs.get(m - 1)[1]) {
                    mergeAdjacent(arr, runs, m - 2, scratch, cmp);
                } else {
                    break;
                }
            }
        }
        while (runs.size() > 1) {
            int m = runs.size();
            int idx = (m >= 3 && runs.get(m - 3)[1] < runs.get(m - 1)[1]) ? m - 3 : m - 2;
            mergeAdjacent(arr, runs, idx, scratch, cmp);
        }
    }

    private static int computeMinRun(int n) {
        int r = 0;
        while (n >= 32) { r |= n & 1; n >>= 1; }
        return n + r;
    }

    private static <T> int countRunAndMakeAscending(T[] arr, int lo, int hi, Comparator<? super T> cmp) {
        int runHi = lo + 1;
        if (runHi == hi) return 1;
        if (cmp.compare(arr[runHi++], arr[lo]) < 0) {
            while (runHi < hi && cmp.compare(arr[runHi], arr[runHi - 1]) < 0) runHi++;
            for (int l = lo, r = runHi - 1; l < r; l++, r--) {
                T tmp = arr[l]; arr[l] = arr[r]; arr[r] = tmp;
            }
        } else {
            while (runHi < hi && cmp.compare(arr[runHi], arr[runHi - 1]) >= 0) runHi++;
        }
        return runHi - lo;
    }

    private static <T> void mergeAdjacent(T[] arr, List<int[]> runs, int idx, T[] scratch, Comparator<? super T> cmp) {
        int[] left = runs.get(idx);
        int[] right = runs.get(idx + 1);
        mergeRuns(arr, left[0], left[0] + left[1], left[0] + left[1] + right[1], scratch, cmp);
        runs.set(idx, new int[] { left[0], left[1] + right[1] });
        runs.remove(idx + 1);
    }

    public static long countInversions(int[] input) {
        if (input.length <= 1) return 0;
        int[] arr = input.clone();
        int[] scratch = new int[arr.length];
        return sortAndCount(arr, 0, arr.length, scratch);
    }

    private static long sortAndCount(int[] a, int lo, int hi, int[] scratch) {
        if (hi - lo <= 1) return 0;
        int mid = lo + ((hi - lo) >>> 1);
        long inv = sortAndCount(a, lo, mid, scratch) + sortAndCount(a, mid, hi, scratch);
        int leftLen = mid - lo;
        System.arraycopy(a, lo, scratch, 0, leftLen);
        int i = 0, j = mid, k = lo;
        while (i < leftLen && j < hi) {
            if (scratch[i] <= a[j]) a[k++] = scratch[i++];
            else { inv += leftLen - i; a[k++] = a[j++]; }
        }
        if (i < leftLen) System.arraycopy(scratch, i, a, k, leftLen - i);
        return inv;
    }
}
