package com.handbook.dsa.m14;

import org.junit.jupiter.api.Test;
import java.util.Random;
import java.util.TreeMap;
import static org.junit.jupiter.api.Assertions.*;

final class AvlTreeTest {
    @Test
    void fourRotationsMaintainBalanceAndHeight() {
        for (int[] seq : new int[][]{{30, 20, 10}, {10, 20, 30}, {30, 10, 20}, {10, 30, 20}}) {
            var tree = new AvlTree<Integer, Integer>();
            for (int k : seq) tree.insert(k, k);
            tree.assertInvariants();
            assertEquals(2, tree.height());
        }
    }

    @Test
    void sequentialInsertionsRespectFibonacciHeightBound() {
        int n = 5000;
        var tree = new AvlTree<Integer, Integer>();
        for (int i = 0; i < n; i++) tree.insert(i, i);
        tree.assertInvariants();
        double maxAllowed = 1.4404 * (Math.log(n + 2) / Math.log(2.0));
        assertTrue(tree.height() <= maxAllowed);
    }

    @Test
    void fuzzDifferentialOracleMatchesTreeMap() {
        var rng = new Random(202614L);
        var sut = new AvlTree<Integer, Integer>();
        var oracle = new TreeMap<Integer, Integer>();

        for (int step = 0; step < 3000; step++) {
            int key = rng.nextInt(600);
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
            if (step % 250 == 0) {
                sut.assertInvariants();
                assertEquals(oracle.size(), sut.size());
            }
        }
        sut.assertInvariants();
    }
}
