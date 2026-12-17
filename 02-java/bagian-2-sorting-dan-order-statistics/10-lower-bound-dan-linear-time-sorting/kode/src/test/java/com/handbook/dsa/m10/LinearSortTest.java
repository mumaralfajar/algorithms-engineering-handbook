package com.handbook.dsa.m10;

import org.junit.jupiter.api.Test;
import java.util.Arrays;
import java.util.Random;

import static org.junit.jupiter.api.Assertions.*;

class LinearSortTest {
    @Test
    void countingSort_ShouldBeStable() {
        Random rng = new Random(10);
        LinearSorters.KeyedRecord[] input = new LinearSorters.KeyedRecord[300];
        for (int i = 0; i < input.length; i++) {
            input[i] = new LinearSorters.KeyedRecord(rng.nextInt(25), i);
        }
        LinearSorters.KeyedRecord[] sorted = LinearSorters.countingSortStable(input, 24);
        for (int i = 1; i < sorted.length; i++) {
            assertTrue(sorted[i - 1].key() <= sorted[i].key());
            if (sorted[i - 1].key() == sorted[i].key()) {
                assertTrue(sorted[i - 1].originalIndex() < sorted[i].originalIndex());
            }
        }
    }

    @Test
    void radixSortInt32_ShouldMatchArraysSortIncludingExtremes() {
        Random rng = new Random(101);
        int[] actual = new int[2005];
        for (int i = 0; i < 2000; i++) actual[i] = rng.nextInt();
        actual[2000] = Integer.MIN_VALUE;
        actual[2001] = -1;
        actual[2002] = 0;
        actual[2003] = 1;
        actual[2004] = Integer.MAX_VALUE;

        int[] expected = actual.clone();
        Arrays.sort(expected);
        LinearSorters.radixSortInt32(actual);
        assertArrayEquals(expected, actual);
    }

    @Test
    void bucketSortUnitInterval_ShouldMatchArraysSort() {
        Random rng = new Random(102);
        double[] actual = new double[5_000];
        for (int i = 0; i < actual.length; i++) actual[i] = rng.nextDouble();
        double[] expected = actual.clone();
        Arrays.sort(expected);

        LinearSorters.bucketSortUnitInterval(actual);
        assertArrayEquals(expected, actual, 1e-12);
    }
}
