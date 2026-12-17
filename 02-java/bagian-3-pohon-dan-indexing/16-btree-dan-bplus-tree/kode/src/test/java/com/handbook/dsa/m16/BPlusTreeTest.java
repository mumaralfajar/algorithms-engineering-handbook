package com.handbook.dsa.m16;

import org.junit.jupiter.api.Test;
import java.util.Map;
import java.util.Random;
import java.util.TreeMap;
import static org.junit.jupiter.api.Assertions.*;

final class BPlusTreeTest {
    @Test
    void rangeScanAcrossLeavesReturnsOrderedSlice() {
        var tree = new BPlusTree<Integer, String>(2);
        for (int i = 100; i >= 1; i--) tree.put(i, "val-" + i);
        tree.assertInvariants();
        assertTrue(tree.height() >= 3);

        var slice = tree.rangeScan(25, 42);
        assertEquals(18, slice.size());
        for (int i = 0; i < slice.size(); i++) {
            assertEquals(25 + i, slice.get(i).getKey());
            assertEquals("val-" + (25 + i), slice.get(i).getValue());
        }
    }

    @Test
    void fuzzDifferentialOracleMatchesTreeMap() {
        for (int degree : new int[]{2, 4}) {
            var rng = new Random(202616L + degree);
            var sut = new BPlusTree<Integer, Integer>(degree);
            var oracle = new TreeMap<Integer, Integer>();

            for (int step = 0; step < 3000; step++) {
                int key = rng.nextInt(450);
                int op = rng.nextInt(100);
                if (op < 55) {
                    int val = rng.nextInt(100_000);
                    sut.put(key, val);
                    oracle.put(key, val);
                } else if (op < 85) {
                    assertEquals(oracle.remove(key) != null, sut.remove(key));
                } else {
                    assertEquals(oracle.get(key), sut.get(key));
                }
                if (step % 250 == 0) {
                    sut.assertInvariants();
                    assertEquals(oracle.size(), sut.size());
                }
            }
            sut.assertInvariants();
            var expected = oracle.entrySet().stream().map(e -> Map.entry(e.getKey(), e.getValue())).toList();
            assertEquals(expected, sut.rangeScan(0, 500));
        }
    }
}
