package com.handbook.dsa.m11;

import org.junit.jupiter.api.Test;
import java.util.Arrays;
import java.util.Random;

import static org.junit.jupiter.api.Assertions.*;

class OrderStatsTest {
    @Test
    void quickSelectAndBfprt_ShouldMatchArraysSortOracleAcross120Trials() {
        Random rng = new Random(110);
        for (int trial = 0; trial < 120; trial++) {
            int n = 1 + rng.nextInt(220);
            int[] base = new int[n];
            int mode = trial % 4;
            for (int i = 0; i < n; i++) {
                base[i] = switch (mode) {
                    case 0 -> rng.nextInt(-500, 500);
                    case 1 -> n - i;
                    case 2 -> 7;
                    default -> rng.nextInt(5);
                };
            }
            int[] sorted = base.clone();
            Arrays.sort(sorted);

            int[] ks = { 0, n / 2, n - 1, rng.nextInt(n) };
            for (int k : ks) {
                assertEquals(sorted[k], SelectionAlgorithms.quickSelect(base.clone(), k, 11L));
                assertEquals(sorted[k], SelectionAlgorithms.medianOfMediansSelect(base.clone(), k));
            }
        }
    }
}
