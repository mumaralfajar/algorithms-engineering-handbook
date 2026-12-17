package com.handbook.dsa.m24;

import org.junit.jupiter.api.Test;
import java.util.Arrays;
import java.util.Random;
import static org.junit.jupiter.api.Assertions.*;

final class DpOptimizationsTest {
    @Test
    void meetInTheMiddleMatchesBruteForceAndScales() {
        var rng = new Random(202624L);
        long[] small = new long[16];
        for (int i = 0; i < 16; i++) small[i] = 1 + rng.nextInt(499);
        long limit = 2100;
        long brute = 0;
        for (int mask = 0; mask < (1 << 16); mask++) {
            long s = 0;
            for (int i = 0; i < 16; i++) if ((mask & (1 << i)) != 0) s += small[i];
            if (s <= limit && s > brute) brute = s;
        }
        assertEquals(brute, DpOptimizations.meetInTheMiddleMaxSubsetSum(small, limit));

        long[] large = new long[32];
        for (int i = 0; i < 32; i++) large[i] = i * 100L + 7;
        long ans = DpOptimizations.meetInTheMiddleMaxSubsetSum(large, 10_000);
        assertTrue(ans <= 10_000 && ans > 9_000);
    }

    @Test
    void convexHullTrickAndDncDpMatchOracles() {
        var rng = new Random(2026244L);
        var cht = new DpOptimizations.MonotonicConvexHullTrick();
        long[] ms = new long[60], bs = new long[60];
        long curM = 1000;
        for (int i = 0; i < 60; i++) {
            curM -= 1 + rng.nextInt(24);
            long b = rng.nextInt(-5000, 5000);
            ms[i] = curM; bs[i] = b;
            cht.addLine(curM, b);
        }
        long x = -100;
        for (int q = 0; q < 100; q++) {
            x += 1 + rng.nextInt(14);
            long exp = Long.MAX_VALUE;
            for (int i = 0; i < 60; i++) exp = Math.min(exp, ms[i] * x + bs[i]);
            assertEquals(exp, cht.queryMin(x));
        }

        long[] nums = new long[30];
        for (int i = 0; i < 30; i++) nums[i] = 1 + rng.nextInt(19);
        int k = 5;
        long[] prefix = new long[31];
        for (int i = 0; i < 30; i++) prefix[i + 1] = prefix[i] + nums[i];
        long[][] naive = new long[k + 1][31];
        for (long[] row : naive) Arrays.fill(row, Long.MAX_VALUE / 4);
        naive[0][0] = 0;
        for (int l = 1; l <= k; l++)
            for (int i = 1; i <= 30; i++)
                for (int p = 0; p < i; p++) {
                    long s = prefix[i] - prefix[p];
                    naive[l][i] = Math.min(naive[l][i], naive[l - 1][p] + s * s);
                }
        assertEquals(naive[k][30], DpOptimizations.partitionArrayMinSquaredSum(nums, k));
    }
}
