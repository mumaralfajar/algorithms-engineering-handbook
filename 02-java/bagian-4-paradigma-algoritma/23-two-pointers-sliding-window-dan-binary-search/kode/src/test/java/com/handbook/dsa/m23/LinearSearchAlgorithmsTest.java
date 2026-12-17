package com.handbook.dsa.m23;

import org.junit.jupiter.api.Test;
import java.util.Random;
import static org.junit.jupiter.api.Assertions.*;

final class LinearSearchAlgorithmsTest {
    @Test
    void slidingWindowMatchesBruteForceOracle() {
        var rng = new Random(202623L);
        for (int trial = 0; trial < 30; trial++) {
            int n = 1 + rng.nextInt(49);
            int[] nums = new int[n];
            for (int i = 0; i < n; i++) nums[i] = rng.nextInt(25);
            long maxSum = rng.nextInt(120);

            int brute = 0;
            for (int l = 0; l < n; l++) {
                long sum = 0;
                for (int r = l; r < n; r++) {
                    sum += nums[r];
                    if (sum <= maxSum) brute = Math.max(brute, r - l + 1);
                }
            }
            assertEquals(brute, LinearSearchAlgorithms.longestSubarraySumAtMost(nums, maxSum));
        }
    }

    @Test
    void boundsAndBinarySearchOnAnswerWork() {
        int[] sorted = {1, 2, 2, 2, 5, 8, 8, 10};
        assertEquals(1, LinearSearchAlgorithms.lowerBound(sorted, 2));
        assertEquals(4, LinearSearchAlgorithms.upperBound(sorted, 2));
        assertEquals(sorted.length, LinearSearchAlgorithms.lowerBound(sorted, 99));

        int[] weights = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10};
        assertEquals(15, LinearSearchAlgorithms.minCapacityToShipWithinDays(weights, 5));
        assertEquals(55, LinearSearchAlgorithms.minCapacityToShipWithinDays(weights, 1));
    }
}
