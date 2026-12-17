package com.handbook.dsa.m02;

import org.junit.jupiter.api.Test;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

import static org.junit.jupiter.api.Assertions.*;

class DynamicArrayTest {
    @Test
    void pushBack_ShouldSatisfyPotentialMethodCopyBound() {
        DynamicArray<Integer> arr = new DynamicArray<>();
        int n = 10_000;
        for (int i = 0; i < n; i++) {
            arr.pushBack(i);
            arr.assertInvariants();
        }
        assertEquals(n, arr.size());
        assertTrue(arr.getTotalElementCopies() <= 2L * n);
    }

    @Test
    void randomMutations_ShouldMatchArrayListOracle() {
        Random rng = new Random(42);
        DynamicArray<Integer> arr = new DynamicArray<>();
        List<Integer> oracle = new ArrayList<>();

        for (int step = 0; step < 5_000; step++) {
            int op = rng.nextInt(100);
            if (op < 55 || oracle.isEmpty()) {
                int v = rng.nextInt(10_000);
                arr.pushBack(v);
                oracle.add(v);
            } else if (op < 85) {
                assertEquals(oracle.removeLast(), arr.popBack());
            } else if (op < 93) {
                int idx = rng.nextInt(oracle.size() + 1);
                int v = rng.nextInt(10_000);
                arr.insertAt(idx, v);
                oracle.add(idx, v);
            } else {
                int idx = rng.nextInt(oracle.size());
                assertEquals(oracle.remove(idx), arr.removeAt(idx));
            }
            arr.assertInvariants();
            assertEquals(oracle.size(), arr.size());
        }

        for (int i = 0; i < oracle.size(); i++) {
            assertEquals(oracle.get(i), arr.get(i));
        }
    }

    @Test
    void alternatingPushPopAtHalfCapacity_ShouldNotThrash() {
        DynamicArray<Integer> arr = new DynamicArray<>();
        for (int i = 0; i <= 64; i++) arr.pushBack(i); // capacity = 128, size = 65
        long copiesBefore = arr.getTotalElementCopies();
        long resizesBefore = arr.getResizeCount();

        for (int i = 0; i < 1_000; i++) {
            arr.popBack();
            arr.pushBack(i);
        }

        assertEquals(resizesBefore, arr.getResizeCount());
        assertEquals(copiesBefore, arr.getTotalElementCopies());
    }
}
