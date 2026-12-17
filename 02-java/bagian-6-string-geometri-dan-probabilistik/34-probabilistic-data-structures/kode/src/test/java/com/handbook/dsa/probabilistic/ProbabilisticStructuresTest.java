package com.handbook.dsa.probabilistic;

import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.HashMap;
import java.util.Map;
import org.junit.jupiter.api.Test;

final class ProbabilisticStructuresTest {
    @Test
    void bloomFilterZeroFalseNegativesAndBoundedFpr() {
        int n = 2000;
        double targetFpr = 0.01;
        var bf = new ProbabilisticStructures.BloomFilter(n, targetFpr);
        for (int i = 0; i < n; i++) bf.add("inserted-" + i);
        for (int i = 0; i < n; i++) assertTrue(bf.mightContain("inserted-" + i));

        int fp = 0;
        int probes = 5000;
        for (int i = 0; i < probes; i++) {
            if (bf.mightContain("absent-" + i)) fp++;
        }
        double empirical = (double) fp / probes;
        assertTrue(empirical <= targetFpr * 2.5, "Empirical FPR too high: " + empirical);
    }

    @Test
    void countMinSketchNeverUnderestimates() {
        var cms = new ProbabilisticStructures.CountMinSketch(0.002, 0.001);
        Map<String, Long> exact = new HashMap<>();
        for (int i = 0; i < 1000; i++) {
            String key = "item-" + (i % 120);
            long w = (i % 15 == 0) ? 25L : 1L;
            cms.add(key, w);
            exact.merge(key, w, Long::sum);
        }
        for (var e : exact.entrySet()) {
            assertTrue(cms.estimate(e.getKey()) >= e.getValue());
        }
    }

    @Test
    void hyperLogLogAccurateAndIdempotent() {
        var hll = new ProbabilisticStructures.HyperLogLog(12);
        int unique = 20_000;
        for (int r = 0; r < 2; r++) {
            for (int i = 0; i < unique; i++) {
                hll.add("user-" + i);
            }
        }
        double est = hll.estimateCardinality();
        double relError = Math.abs(est - unique) / unique;
        assertTrue(relError < 0.05, "Relative error too high: " + relError);
    }
}
