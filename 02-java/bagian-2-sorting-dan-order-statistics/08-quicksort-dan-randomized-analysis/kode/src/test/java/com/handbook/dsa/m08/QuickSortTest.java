package com.handbook.dsa.m08;

import org.junit.jupiter.api.Test;
import java.util.Arrays;
import java.util.Random;

import static org.junit.jupiter.api.Assertions.*;

class QuickSortTest {
    @Test
    void allVariants_ShouldMatchArraysSortAcrossPatterns() {
        int[] sizes = { 0, 1, 2, 19, 600 };
        for (int n : sizes) {
            Random rng = new Random(800 + n);
            int[] random = new int[n];
            int[] sorted = new int[n];
            int[] reversed = new int[n];
            int[] fewUnique = new int[n];
            for (int i = 0; i < n; i++) {
                random[i] = rng.nextInt(-5000, 5000);
                sorted[i] = i;
                reversed[i] = n - i;
                fewUnique[i] = rng.nextInt(3);
            }

            for (int[] src : new int[][] { random, sorted, reversed, fewUnique }) {
                int[] expected = src.clone();
                Arrays.sort(expected);

                int[] a1 = src.clone();
                int[] a2 = src.clone();
                int[] a3 = src.clone();
                int[] a4 = src.clone();

                QuickSortVariants.quickSortLomuto(a1, 8L);
                QuickSortVariants.quickSortHoare(a2, 8L);
                QuickSortVariants.quickSort3Way(a3, 8L);
                QuickSortVariants.dualPivotQuickSort(a4);

                assertArrayEquals(expected, a1);
                assertArrayEquals(expected, a2);
                assertArrayEquals(expected, a3);
                assertArrayEquals(expected, a4);
            }
        }
    }

    @Test
    void quickSort3Way_ShouldBeLinearOnAllDuplicates() {
        int[] dups = new int[5_000];
        Arrays.fill(dups, 7);
        long cmp = QuickSortVariants.quickSort3Way(dups, 8L);
        assertTrue(cmp < 5_050, "Comparisons pada duplikat: " + cmp);
    }
}
