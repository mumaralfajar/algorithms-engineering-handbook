package com.handbook.dsa.m09;

import org.junit.jupiter.api.Test;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.PriorityQueue;
import java.util.Random;

import static org.junit.jupiter.api.Assertions.*;

class HeapPriorityTest {
    @Test
    void daryMinHeap_RandomFuzz_ShouldMatchPriorityQueueOracle() {
        for (int arity : new int[] { 2, 4 }) {
            Random rng = new Random(90 + arity);
            DaryMinHeap<Integer> heap = new DaryMinHeap<>(arity);
            PriorityQueue<Integer> oracle = new PriorityQueue<>();

            for (int step = 0; step < 4_000; step++) {
                if (rng.nextInt(100) < 60 || oracle.isEmpty()) {
                    int val = rng.nextInt(-1000, 1000);
                    heap.push(val);
                    oracle.add(val);
                } else {
                    assertEquals(oracle.poll(), heap.popMin());
                }
                if (step % 50 == 0) heap.assertInvariants();
            }
            heap.assertInvariants();
        }
    }

    @Test
    void buildHeapBottomUp_ShouldPopInSortedOrder() {
        Random rng = new Random(99);
        List<Integer> raw = new ArrayList<>();
        for (int i = 0; i < 500; i++) raw.add(rng.nextInt(10_000));

        DaryMinHeap<Integer> heap = new DaryMinHeap<>(4, raw);
        heap.assertInvariants();

        List<Integer> popped = new ArrayList<>();
        while (heap.size() > 0) popped.add(heap.popMin());

        raw.sort(Integer::compareTo);
        assertEquals(raw, popped);
    }

    @Test
    void heapSort_ShouldMatchArraysSortOracle() {
        Random rng = new Random(91);
        int[] arr = new int[400];
        for (int i = 0; i < arr.length; i++) arr[i] = rng.nextInt(-500, 500);
        int[] expected = arr.clone();
        Arrays.sort(expected);

        HeapSort.sortInPlace(arr);
        assertArrayEquals(expected, arr);
    }
}
