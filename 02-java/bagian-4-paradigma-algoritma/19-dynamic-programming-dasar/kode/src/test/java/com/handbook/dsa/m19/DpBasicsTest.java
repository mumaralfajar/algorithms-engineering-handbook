package com.handbook.dsa.m19;

import org.junit.jupiter.api.Test;
import java.util.Random;
import static org.junit.jupiter.api.Assertions.*;

final class DpBasicsTest {
    @Test
    void lcsAndEditDistanceReturnOptimalResults() {
        String lcs = DpBasics.lcsWithReconstruction("ABCBDAB", "BDCABA");
        assertEquals(4, lcs.length());
        assertEquals(3, DpBasics.editDistance("kitten", "sitting"));
        assertEquals(0, DpBasics.editDistance("", ""));
    }

    @Test
    void knapsack01MatchesBruteForceOracle() {
        var rng = new Random(202619L);
        for (int trial = 0; trial < 30; trial++) {
            int n = 1 + rng.nextInt(12);
            int[] w = new int[n];
            int[] v = new int[n];
            for (int i = 0; i < n; i++) {
                w[i] = 1 + rng.nextInt(14);
                v[i] = 1 + rng.nextInt(49);
            }
            int cap = 5 + rng.nextInt(40);
            int brute = 0;
            for (int mask = 0; mask < (1 << n); mask++) {
                int tw = 0, tv = 0;
                for (int i = 0; i < n; i++) {
                    if ((mask & (1 << i)) != 0) { tw += w[i]; tv += v[i]; }
                }
                if (tw <= cap && tv > brute) brute = tv;
            }
            var res = DpBasics.knapsack01WithItems(w, v, cap);
            assertEquals(brute, res.maxValue());
            assertEquals(brute, DpBasics.knapsack01Memoized(w, v, cap));
            int sumV = res.chosenIndices().stream().mapToInt(i -> v[i]).sum();
            int sumW = res.chosenIndices().stream().mapToInt(i -> w[i]).sum();
            assertEquals(res.maxValue(), sumV);
            assertTrue(sumW <= cap);
        }
    }
}
