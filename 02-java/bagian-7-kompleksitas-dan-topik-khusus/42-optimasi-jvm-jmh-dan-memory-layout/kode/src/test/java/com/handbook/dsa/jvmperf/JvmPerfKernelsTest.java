package com.handbook.dsa.jvmperf;

import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

class JvmPerfKernelsTest {

    @Test
    void soaKernelMatchesAooKernel() {
        int n = 1_000;
        var aoo = new JvmPerfKernels.PointObj[n];
        double[] xs = new double[n];
        double[] ys = new double[n];
        for (int i = 0; i < n; i++) {
            xs[i] = i * 0.25;
            ys[i] = (n - i) * 0.5;
            aoo[i] = new JvmPerfKernels.PointObj(xs[i], ys[i]);
        }
        var soa = new JvmPerfKernels.PointsSoA(xs, ys);

        double sumAoo = JvmPerfKernels.sumSquaredDistancesAoO(aoo, 10.0, -5.0);
        double sumSoa = JvmPerfKernels.sumSquaredDistancesSoA(soa, 10.0, -5.0);
        assertEquals(sumAoo, sumSoa, 1e-9);
    }

    @Test
    void zeroAllocCsvParserMatchesStringSplitOracle() {
        String csv = " 12, -5, 0, 1004, -99, 42 ";
        long expected = 0L;
        for (String part : csv.trim().split(",")) {
            expected += Long.parseLong(part.trim());
        }
        assertEquals(expected, JvmPerfKernels.parseAndSumCsvZeroAlloc(csv));
        assertEquals(0L, JvmPerfKernels.parseAndSumCsvZeroAlloc(""));
    }

    @Test
    void primitiveIntArrayBufferMatchesBoxedListSum() {
        var buf = new JvmPerfKernels.IntArrayBuffer(4);
        List<Integer> boxed = new ArrayList<>();
        for (int i = -50; i <= 150; i++) {
            buf.add(i);
            boxed.add(i);
        }
        long expected = boxed.stream().mapToLong(Integer::intValue).sum();
        assertEquals(boxed.size(), buf.size());
        assertEquals(expected, buf.sum());
        assertEquals(0, buf.get(50));

        JvmPerfKernels.blackholeSink(buf.sum());
        assertEquals(expected, JvmPerfKernels.lastBlackholeValue());
    }
}
