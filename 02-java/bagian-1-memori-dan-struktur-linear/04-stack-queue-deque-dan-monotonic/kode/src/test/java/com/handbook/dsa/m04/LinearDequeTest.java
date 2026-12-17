package com.handbook.dsa.m04;

import org.junit.jupiter.api.Test;
import java.util.ArrayDeque;
import java.util.Arrays;
import java.util.Deque;
import java.util.Random;

import static org.junit.jupiter.api.Assertions.*;

class LinearDequeTest {
    @Test
    void circularDeque_RandomFuzz_ShouldMatchArrayDequeOracle() {
        Random rng = new Random(404);
        CircularDeque<Integer> dq = new CircularDeque<>();
        Deque<Integer> oracle = new ArrayDeque<>();

        for (int step = 0; step < 4_000; step++) {
            int op = rng.nextInt(100);
            if (op < 30 || oracle.isEmpty()) {
                int v = rng.nextInt(10_000);
                dq.pushFront(v);
                oracle.addFirst(v);
            } else if (op < 60) {
                int v = rng.nextInt(10_000);
                dq.pushBack(v);
                oracle.addLast(v);
            } else if (op < 80) {
                assertEquals(oracle.removeFirst(), dq.popFront());
            } else {
                assertEquals(oracle.removeLast(), dq.popBack());
            }
            dq.assertInvariants();
            assertEquals(oracle.size(), dq.size());
        }
    }

    @Test
    void monotonicAlgorithms_ShouldMatchBruteForceOracle() {
        Random rng = new Random(88);
        int[] arr = new int[200];
        for (int i = 0; i < arr.length; i++) arr[i] = rng.nextInt(-50, 200);

        int[] expectedNge = new int[arr.length];
        Arrays.fill(expectedNge, -1);
        for (int i = 0; i < arr.length; i++) {
            for (int j = i + 1; j < arr.length; j++) {
                if (arr[j] > arr[i]) { expectedNge[i] = arr[j]; break; }
            }
        }
        assertArrayEquals(expectedNge, MonotonicAlgorithms.nextGreaterElements(arr));

        int k = 13;
        int[] expectedSwm = new int[arr.length - k + 1];
        for (int i = 0; i <= arr.length - k; i++) {
            int max = arr[i];
            for (int j = i + 1; j < i + k; j++) max = Math.max(max, arr[j]);
            expectedSwm[i] = max;
        }
        assertArrayEquals(expectedSwm, MonotonicAlgorithms.slidingWindowMaximum(arr, k));

        int[] nonNeg = Arrays.stream(arr).map(Math::abs).toArray();
        long expectedRect = 0;
        for (int i = 0; i < nonNeg.length; i++) {
            int minH = nonNeg[i];
            for (int j = i; j < nonNeg.length; j++) {
                minH = Math.min(minH, nonNeg[j]);
                expectedRect = Math.max(expectedRect, (long) minH * (j - i + 1));
            }
        }
        assertEquals(expectedRect, MonotonicAlgorithms.largestRectangleInHistogram(nonNeg));
    }
}
