package com.handbook.dsa.m01;

import org.junit.jupiter.api.Test;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class MemoryLayoutsTest {
    @Test
    void compressedOopsMemoryModel_ShouldShowBoxedOverhead() {
        int n = 1_000_000;
        long primBytes = MemoryLayouts.estimateIntArrayBytes(n);
        long boxedBytes = MemoryLayouts.estimateBoxedIntegerArrayBytes(n);
        assertEquals(4_000_016L, primBytes);
        assertEquals(20_000_016L, boxedBytes);
        assertTrue(boxedBytes >= 5L * primBytes - 100);
    }

    @Test
    void flatAndRecordComputations_ShouldProduceIdenticalResults() {
        int n = 500;
        double[] flat = new double[n * 3];
        MemoryLayouts.Point3D[] records = new MemoryLayouts.Point3D[n];
        int[] prim = new int[n];
        List<Integer> boxed = new ArrayList<>(n);

        for (int i = 0; i < n; i++) {
            double x = i, y = i * 2.0, z = i * 0.5;
            flat[i * 3] = x;
            flat[i * 3 + 1] = y;
            flat[i * 3 + 2] = z;
            records[i] = new MemoryLayouts.Point3D(x, y, z);
            prim[i] = i * 3;
            boxed.add(i * 3);
        }

        assertEquals(MemoryLayouts.sumZRecords(records), MemoryLayouts.sumZFlat(flat), 1e-9);
        assertEquals(MemoryLayouts.sumPrimitiveArray(prim), MemoryLayouts.sumBoxedList(boxed));
    }

    @Test
    void integerValueOfCache_ShouldCacheOnlySmallRange() {
        Integer a1 = Integer.valueOf(127);
        Integer a2 = Integer.valueOf(127);
        assertSame(a1, a2);

        Integer b1 = Integer.valueOf(128);
        Integer b2 = Integer.valueOf(128);
        assertNotSame(b1, b2);
    }
}
