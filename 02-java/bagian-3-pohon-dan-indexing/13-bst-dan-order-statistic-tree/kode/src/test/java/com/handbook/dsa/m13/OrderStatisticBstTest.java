package com.handbook.dsa.m13;

import org.junit.jupiter.api.Test;
import java.util.List;
import java.util.Random;
import java.util.TreeMap;
import static org.junit.jupiter.api.Assertions.*;

final class OrderStatisticBstTest {
    @Test
    void hibbardDeletionAllThreeCasesPreservesInvariants() {
        var tree = new OrderStatisticBst<Integer, String>();
        for (int k : new int[]{20, 10, 30, 5, 15, 25, 40, 22}) {
            tree.insert(k, "v" + k);
        }
        tree.assertInvariants();
        assertTrue(tree.remove(5));
        assertTrue(tree.remove(25));
        assertTrue(tree.remove(20));
        tree.assertInvariants();
        assertEquals(List.of(10, 15, 22, 30, 40), tree.inOrderKeys());
        assertEquals(22, tree.successor(15));
        assertEquals(15, tree.predecessor(22));
    }

    @Test
    void fuzzDifferentialOracleMatchesTreeMap() {
        var rng = new Random(202613L);
        var sut = new OrderStatisticBst<Integer, Integer>();
        var oracle = new TreeMap<Integer, Integer>();

        for (int step = 0; step < 2000; step++) {
            int key = rng.nextInt(300);
            int op = rng.nextInt(100);
            if (op < 55) {
                int val = rng.nextInt(10_000);
                sut.insert(key, val);
                oracle.put(key, val);
            } else if (op < 80) {
                assertEquals(oracle.remove(key) != null, sut.remove(key));
            } else {
                assertEquals(oracle.get(key), sut.get(key));
            }

            if (step % 150 == 0) {
                sut.assertInvariants();
                var keys = List.copyOf(oracle.keySet());
                assertEquals(keys.size(), sut.size());
                for (int r = 0; r < keys.size(); r += Math.max(1, keys.size() / 7)) {
                    assertEquals(keys.get(r), sut.select(r));
                    assertEquals(r, sut.rank(keys.get(r)));
                }
            }
        }
        sut.assertInvariants();
        assertThrows(IndexOutOfBoundsException.class, () -> sut.select(-1));
        assertThrows(IndexOutOfBoundsException.class, () -> sut.select(sut.size()));
    }
}
