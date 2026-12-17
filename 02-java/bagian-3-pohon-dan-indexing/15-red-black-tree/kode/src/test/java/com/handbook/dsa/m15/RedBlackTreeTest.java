package com.handbook.dsa.m15;

import org.junit.jupiter.api.Test;
import java.util.Random;
import java.util.TreeMap;
import static org.junit.jupiter.api.Assertions.*;

final class RedBlackTreeTest {
    @Test
    void sequentialInsertionsRespectHeightBound() {
        int n = 4000;
        var tree = new RedBlackTree<Integer, Integer>();
        for (int i = 0; i < n; i++) tree.insert(i, i * 2);
        tree.assertInvariants();
        double maxAllowed = 2.0 * (Math.log(n + 1) / Math.log(2.0));
        assertTrue(tree.height() <= maxAllowed);
        assertTrue(tree.blackHeight() >= 1);
    }

    @Test
    void fuzzDifferentialOracleMatchesTreeMap() {
        var rng = new Random(202615L);
        var sut = new RedBlackTree<Integer, Integer>();
        var oracle = new TreeMap<Integer, Integer>();

        for (int step = 0; step < 4000; step++) {
            int key = rng.nextInt(500);
            int op = rng.nextInt(100);
            if (op < 55) {
                int val = rng.nextInt(100_000);
                sut.insert(key, val);
                oracle.put(key, val);
            } else if (op < 85) {
                assertEquals(oracle.remove(key) != null, sut.remove(key));
            } else {
                assertEquals(oracle.get(key), sut.get(key));
            }
            if (step % 100 == 0) {
                sut.assertInvariants();
                assertEquals(oracle.size(), sut.size());
            }
        }
        sut.assertInvariants();
        for (var e : oracle.entrySet()) {
            assertEquals(e.getValue(), sut.get(e.getKey()));
        }
    }
}
