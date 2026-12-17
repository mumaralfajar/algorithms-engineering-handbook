package com.handbook.dsa.m10;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

public final class LinearSorters {
    public record KeyedRecord(int key, int originalIndex) {}

    private LinearSorters() {}

    public static KeyedRecord[] countingSortStable(KeyedRecord[] input, int maxKey) {
        if (input.length == 0) return new KeyedRecord[0];
        int[] counts = new int[maxKey + 1];
        for (KeyedRecord r : input) counts[r.key()]++;
        for (int k = 1; k <= maxKey; k++) counts[k] += counts[k - 1];

        KeyedRecord[] output = new KeyedRecord[input.length];
        for (int i = input.length - 1; i >= 0; i--) {
            int key = input[i].key();
            output[--counts[key]] = input[i];
        }
        return output;
    }

    public static void radixSortInt32(int[] a) {
        if (a.length <= 1) return;
        int n = a.length;
        int[] scratch = new int[n];
        int[] counts = new int[256];

        // Flip sign bit di pass ke-4 (atau map seluruh elemen via XOR 0x80000000)
        for (int i = 0; i < n; i++) a[i] ^= 0x8000_0000;

        for (int shift = 0; shift < 32; shift += 8) {
            Arrays.fill(counts, 0);
            for (int v : a) counts[(v >>> shift) & 0xFF]++;

            int sum = 0;
            for (int b = 0; b < 256; b++) {
                int c = counts[b];
                counts[b] = sum;
                sum += c;
            }
            for (int v : a) {
                int bucket = (v >>> shift) & 0xFF;
                scratch[counts[bucket]++] = v;
            }
            System.arraycopy(scratch, 0, a, 0, n);
        }

        for (int i = 0; i < n; i++) a[i] ^= 0x8000_0000;
    }

    public static void bucketSortUnitInterval(double[] a) {
        int n = a.length;
        if (n <= 1) return;
        @SuppressWarnings("unchecked")
        List<Double>[] buckets = (List<Double>[]) new List<?>[n];
        for (int i = 0; i < n; i++) buckets[i] = new ArrayList<>();

        for (double v : a) {
            int idx = Math.clamp((int) (v * n), 0, n - 1);
            buckets[idx].add(v);
        }

        int pos = 0;
        for (List<Double> b : buckets) {
            if (b.size() > 1) Collections.sort(b);
            for (double v : b) a[pos++] = v;
        }
    }
}
