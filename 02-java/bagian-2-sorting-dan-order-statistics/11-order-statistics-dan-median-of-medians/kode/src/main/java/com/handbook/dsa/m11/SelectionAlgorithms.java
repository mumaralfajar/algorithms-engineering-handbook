package com.handbook.dsa.m11;

import java.util.Random;

public final class SelectionAlgorithms {
    private SelectionAlgorithms() {}

    public static int quickSelect(int[] a, int k, long seed) {
        if (k < 0 || k >= a.length) throw new IndexOutOfBoundsException(k);
        Random rng = new Random(seed);
        int lo = 0, hi = a.length - 1;
        while (lo <= hi) {
            if (lo == hi) return a[lo];
            int pIdx = lo + rng.nextInt(hi - lo + 1);
            int[] range = partition3Way(a, lo, hi, pIdx);
            if (k < range[0]) hi = range[0] - 1;
            else if (k > range[1]) lo = range[1] + 1;
            else return a[k];
        }
        return a[k];
    }

    public static int medianOfMediansSelect(int[] a, int k) {
        if (k < 0 || k >= a.length) throw new IndexOutOfBoundsException(k);
        return selectBfprt(a, 0, a.length - 1, k);
    }

    private static int selectBfprt(int[] a, int lo, int hi, int k) {
        while (true) {
            int len = hi - lo + 1;
            if (len <= 5) {
                insertionSort(a, lo, hi);
                return a[k];
            }
            int numMedians = 0;
            for (int start = lo; start <= hi; start += 5) {
                int groupEnd = Math.min(hi, start + 4);
                insertionSort(a, start, groupEnd);
                int medianIdx = start + (groupEnd - start) / 2;
                swap(a, lo + numMedians, medianIdx);
                numMedians++;
            }
            int pivotVal = selectBfprt(a, lo, lo + numMedians - 1, lo + numMedians / 2);
            int pivotPos = lo;
            for (int i = lo; i <= hi; i++) {
                if (a[i] == pivotVal) { pivotPos = i; break; }
            }
            int[] range = partition3Way(a, lo, hi, pivotPos);
            if (k < range[0]) hi = range[0] - 1;
            else if (k > range[1]) lo = range[1] + 1;
            else return a[k];
        }
    }

    private static int[] partition3Way(int[] a, int lo, int hi, int pivotIndex) {
        swap(a, lo, pivotIndex);
        int pivot = a[lo];
        int lt = lo, i = lo + 1, gt = hi;
        while (i <= gt) {
            if (a[i] < pivot) swap(a, lt++, i++);
            else if (a[i] > pivot) swap(a, i, gt--);
            else i++;
        }
        return new int[] { lt, gt };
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
