package com.handbook.dsa.m07;

import org.junit.jupiter.api.Test;
import java.util.Arrays;
import java.util.Comparator;
import java.util.Random;

import static org.junit.jupiter.api.Assertions.*;

class MergeTimSortTest {
    record Item(int key, int originalIndex) {}

    @Test
    void allThreeSorts_ShouldPreserveStabilityOnDuplicateKeys() {
        Random rng = new Random(7);
        Item[] source = new Item[300];
        for (int i = 0; i < source.length; i++) source[i] = new Item(rng.nextInt(20), i);
        Comparator<Item> byKey = Comparator.comparingInt(Item::key);

        Item[] a1 = source.clone();
        Item[] a2 = source.clone();
        Item[] a3 = source.clone();

        SortingAlgorithms.insertionSort(a1, 0, a1.length, byKey);
        SortingAlgorithms.mergeSort(a2, byKey);
        SortingAlgorithms.miniTimSort(a3, byKey);

        for (Item[] arr : new Item[][] { a1, a2, a3 }) {
            for (int i = 1; i < arr.length; i++) {
                assertTrue(arr[i - 1].key() <= arr[i].key());
                if (arr[i - 1].key() == arr[i].key()) {
                    assertTrue(arr[i - 1].originalIndex() < arr[i].originalIndex());
                }
            }
        }
    }

    @Test
    void mergeAndTimSort_ShouldMatchArraysSortAcrossPatterns() {
        int[] sizes = { 0, 1, 17, 500 };
        for (int n : sizes) {
            Random rng = new Random(70 + n);
            Integer[] random = new Integer[n];
            Integer[] sorted = new Integer[n];
            Integer[] reversed = new Integer[n];
            for (int i = 0; i < n; i++) {
                random[i] = rng.nextInt(-1000, 1000);
                sorted[i] = i;
                reversed[i] = n - i;
            }
            for (Integer[] src : new Integer[][] { random, sorted, reversed }) {
                Integer[] expected = src.clone();
                Arrays.sort(expected);
                Integer[] m = src.clone();
                Integer[] t = src.clone();
                SortingAlgorithms.mergeSort(m, Integer::compareTo);
                SortingAlgorithms.miniTimSort(t, Integer::compareTo);
                assertArrayEquals(expected, m);
                assertArrayEquals(expected, t);
            }
        }
    }

    @Test
    void countInversions_ShouldMatchBruteForceOracle() {
        Random rng = new Random(77);
        int[] arr = new int[150];
        for (int i = 0; i < arr.length; i++) arr[i] = rng.nextInt(50);

        long brute = 0;
        for (int i = 0; i < arr.length; i++) {
            for (int j = i + 1; j < arr.length; j++) {
                if (arr[i] > arr[j]) brute++;
            }
        }
        assertEquals(brute, SortingAlgorithms.countInversions(arr));
    }
}
