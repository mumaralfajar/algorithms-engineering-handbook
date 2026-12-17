package com.handbook.dsa.parallel;

import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Random;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicLong;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class ParallelAndLockFreeTest {

    @Test
    void parallelMergeSortMatchesArraysSortAcrossEdgeAndRandomCases() {
        int[] empty = new int[0];
        ParallelAndLockFree.parallelMergeSort(empty, 64);
        assertArrayEquals(new int[0], empty);

        int[] single = {42};
        ParallelAndLockFree.parallelMergeSort(single, 64);
        assertArrayEquals(new int[] {42}, single);

        int[] random = new int[50_000];
        Random rng = new Random(2026L);
        for (int i = 0; i < random.length; i++) {
            random[i] = rng.nextInt(100_000) - 50_000;
        }
        int[] expected = random.clone();
        Arrays.sort(expected);

        ParallelAndLockFree.parallelMergeSort(random, 512);
        assertArrayEquals(expected, random);
    }

    @Test
    void treiberStackPreservesAllElementsUnderConcurrentStress() throws InterruptedException {
        var stack = new ParallelAndLockFree.TreiberStack<Integer>();
        int threads = 8;
        int itemsPerThread = 2_000;
        CountDownLatch startLatch = new CountDownLatch(1);
        CountDownLatch pushDone = new CountDownLatch(threads);
        AtomicLong expectedSum = new AtomicLong();

        List<Thread> workers = new ArrayList<>();
        for (int t = 0; t < threads; t++) {
            int base = t * itemsPerThread;
            Thread th = new Thread(() -> {
                try {
                    startLatch.await();
                    long localSum = 0;
                    for (int i = 0; i < itemsPerThread; i++) {
                        int val = base + i;
                        stack.push(val);
                        localSum += val;
                    }
                    expectedSum.addAndGet(localSum);
                } catch (InterruptedException ex) {
                    Thread.currentThread().interrupt();
                } finally {
                    pushDone.countDown();
                }
            });
            workers.add(th);
            th.start();
        }

        startLatch.countDown();
        pushDone.await();

        AtomicLong poppedSum = new AtomicLong();
        AtomicLong poppedCount = new AtomicLong();
        CountDownLatch popDone = new CountDownLatch(threads);
        for (int t = 0; t < threads; t++) {
            Thread th = new Thread(() -> {
                long localSum = 0;
                long localCount = 0;
                while (true) {
                    var opt = stack.pop();
                    if (opt.isEmpty()) {
                        break;
                    }
                    localSum += opt.get();
                    localCount++;
                }
                poppedSum.addAndGet(localSum);
                poppedCount.addAndGet(localCount);
                popDone.countDown();
            });
            th.start();
        }
        popDone.await();

        assertEquals((long) threads * itemsPerThread, poppedCount.get());
        assertEquals(expectedSum.get(), poppedSum.get());
        assertTrue(stack.isEmpty());
    }
}
