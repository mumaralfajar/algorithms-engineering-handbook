package com.handbook.dsa.m03;

import org.junit.jupiter.api.Test;
import java.util.List;
import java.util.Random;
import java.util.TreeMap;

import static org.junit.jupiter.api.Assertions.*;

class LinkedSkipTest {
    @Test
    void doublyLinkedList_ShouldPreserveSentinelInvariants() {
        DoublyLinkedList<String> list = new DoublyLinkedList<>();
        var a = list.addLast("A");
        list.addLast("B");
        var c = list.addLast("C");
        list.assertInvariants();

        list.moveToFront(c);
        list.assertInvariants();
        assertEquals("B", list.removeLast());
        assertEquals("A", list.remove(a));
        assertEquals("C", list.remove(c));
        assertEquals(0, list.size());
        list.assertInvariants();
    }

    @Test
    void skipList_RandomFuzz_ShouldMatchTreeMapOracle() {
        Random rng = new Random(103);
        SkipList<Integer, Integer> skip = new SkipList<>(103L);
        TreeMap<Integer, Integer> oracle = new TreeMap<>();

        for (int step = 0; step < 3_000; step++) {
            int key = rng.nextInt(400);
            int op = rng.nextInt(100);
            if (op < 55) {
                int val = rng.nextInt(10_000);
                skip.put(key, val);
                oracle.put(key, val);
            } else if (op < 80) {
                assertEquals(oracle.remove(key) != null, skip.remove(key));
            } else {
                assertEquals(oracle.get(key), skip.get(key));
            }
            if (step % 25 == 0) skip.assertInvariants();
        }
        skip.assertInvariants();
        assertEquals(oracle.size(), skip.size());

        List<Integer> rangeActual = skip.rangeKeys(100, 150);
        List<Integer> rangeExpected = oracle.subMap(100, true, 150, true).keySet().stream().toList();
        assertEquals(rangeExpected, rangeActual);
    }

    @Test
    void skipList_AverageSearchSteps_ShouldBeLogarithmic() {
        SkipList<Integer, Integer> skip = new SkipList<>(99L);
        int n = 4096;
        for (int i = 0; i < n; i++) skip.put(i, i);

        Random rng = new Random(7);
        long totalSteps = 0;
        int trials = 500;
        for (int i = 0; i < trials; i++) {
            assertNotNull(skip.get(rng.nextInt(n)));
            totalSteps += skip.getLastSearchSteps();
        }
        double avg = (double) totalSteps / trials;
        assertTrue(avg < 48.0, "Rata-rata langkah terlalu tinggi: " + avg);
    }

    @Test
    void floydCycleDetector_ShouldFindExactCycleStart() {
        var n1 = new FloydCycleDetector.SinglyNode(1);
        var n2 = new FloydCycleDetector.SinglyNode(2);
        var n3 = new FloydCycleDetector.SinglyNode(3);
        var n4 = new FloydCycleDetector.SinglyNode(4);
        n1.next = n2; n2.next = n3; n3.next = n4; n4.next = n2;

        assertSame(n2, FloydCycleDetector.findCycleStart(n1));
        n4.next = null;
        assertNull(FloydCycleDetector.findCycleStart(n1));
    }
}
