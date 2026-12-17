package com.handbook.dsa.m17;

import org.junit.jupiter.api.Test;
import java.util.Random;
import static org.junit.jupiter.api.Assertions.*;

final class RangeQueryTest {
    @Test
    void lazySegmentTreeFuzzOracleMatchesBruteForce() {
        var rng = new Random(202617L);
        int n = 80;
        long[] oracle = new long[n];
        for (int i = 0; i < n; i++) oracle[i] = rng.nextInt(-50, 50);

        var seg = new LazySegmentTree(oracle);
        for (int step = 0; step < 2000; step++) {
            int a = rng.nextInt(n);
            int b = rng.nextInt(n);
            int l = Math.min(a, b);
            int r = Math.max(a, b);
            int op = rng.nextInt(3);
            if (op == 0) {
                long delta = rng.nextInt(-20, 21);
                seg.rangeAdd(l, r, delta);
                for (int i = l; i <= r; i++) oracle[i] += delta;
            } else if (op == 1) {
                long exp = 0;
                for (int i = l; i <= r; i++) exp += oracle[i];
                assertEquals(exp, seg.querySum(l, r));
            } else {
                long exp = Long.MIN_VALUE;
                for (int i = l; i <= r; i++) exp = Math.max(exp, oracle[i]);
                assertEquals(exp, seg.queryMax(l, r));
            }
        }
    }

    @Test
    void fenwickTreeFuzzOracleMatchesBruteForce() {
        var rng = new Random(2026177L);
        int n = 64;
        long[] oracle = new long[n];
        for (int i = 0; i < n; i++) oracle[i] = rng.nextInt(1, 20);

        var bit = new FenwickTree(oracle);
        for (int step = 0; step < 1500; step++) {
            if (rng.nextInt(2) == 0) {
                int idx = rng.nextInt(n);
                long delta = rng.nextInt(0, 15);
                bit.add(idx, delta);
                oracle[idx] += delta;
            } else {
                int a = rng.nextInt(n);
                int b = rng.nextInt(n);
                int l = Math.min(a, b);
                int r = Math.max(a, b);
                long exp = 0;
                for (int i = l; i <= r; i++) exp += oracle[i];
                assertEquals(exp, bit.rangeSum(l, r));
            }
        }
        long total = bit.prefixSum(n - 1);
        assertEquals(0, bit.lowerBoundPrefix(1));
        assertEquals(n, bit.lowerBoundPrefix(total + 1));
    }
}
