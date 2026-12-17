package com.handbook.dsa.m05;

import org.junit.jupiter.api.Test;
import java.util.HashMap;
import java.util.Map;
import java.util.Random;

import static org.junit.jupiter.api.Assertions.*;

class HashTableTest {
    @Test
    void chainingAndRobinHood_RandomFuzz_ShouldMatchHashMapOracle() {
        Random rng = new Random(205);
        ChainingHashTable<Integer> chaining = new ChainingHashTable<>(16, 205L);
        RobinHoodHashTable<Integer> robin = new RobinHoodHashTable<>(16, 307L);
        Map<Integer, Integer> oracle = new HashMap<>();

        for (int step = 0; step < 4_000; step++) {
            int key = rng.nextInt(-500, 500);
            int op = rng.nextInt(100);
            if (op < 55) {
                int val = rng.nextInt(10_000);
                chaining.put(key, val);
                robin.put(key, val);
                oracle.put(key, val);
            } else if (op < 80) {
                boolean expected = oracle.remove(key) != null;
                assertEquals(expected, chaining.remove(key));
                assertEquals(expected, robin.remove(key));
            } else {
                Integer expected = oracle.get(key);
                assertEquals(expected, chaining.get(key));
                assertEquals(expected, robin.get(key));
            }
            if (step % 50 == 0) {
                chaining.assertInvariants();
                robin.assertInvariants();
            }
        }
        chaining.assertInvariants();
        robin.assertInvariants();
        assertEquals(oracle.size(), chaining.size());
        assertEquals(oracle.size(), robin.size());
    }

    @Test
    void robinHood_MaxProbeDistance_ShouldStayBounded() {
        RobinHoodHashTable<Integer> robin = new RobinHoodHashTable<>(16, 307L);
        for (int i = 0; i < 6_000; i++) {
            robin.put(i * 37, i);
        }
        robin.assertInvariants();
        assertTrue(robin.maxProbeDistance() < 32,
            "MaxProbeDistance terlalu besar: " + robin.maxProbeDistance());
    }
}
