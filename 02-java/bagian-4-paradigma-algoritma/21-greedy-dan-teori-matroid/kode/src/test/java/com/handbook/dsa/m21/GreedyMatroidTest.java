package com.handbook.dsa.m21;

import org.junit.jupiter.api.Test;
import java.util.Arrays;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;
import static org.junit.jupiter.api.Assertions.*;

final class GreedyMatroidTest {
    @Test
    void intervalSchedulingMatchesDpOracle() {
        var rng = new Random(202621L);
        for (int trial = 0; trial < 20; trial++) {
            int n = 25;
            var intervals = new GreedyMatroid.Interval[n];
            for (int i = 0; i < n; i++) {
                int s = rng.nextInt(60);
                intervals[i] = new GreedyMatroid.Interval(s, s + 1 + rng.nextInt(14));
            }
            var greedy = GreedyMatroid.maxNonOverlappingIntervals(intervals);
            for (int i = 1; i < greedy.size(); i++) {
                assertTrue(greedy.get(i - 1).end() <= greedy.get(i).start());
            }
            var sorted = intervals.clone();
            Arrays.sort(sorted, Comparator.comparingInt(GreedyMatroid.Interval::end));
            int[] dp = new int[n];
            int best = 0;
            for (int i = 0; i < n; i++) {
                dp[i] = 1;
                for (int j = 0; j < i; j++) {
                    if (sorted[j].end() <= sorted[i].start()) dp[i] = Math.max(dp[i], dp[j] + 1);
                }
                best = Math.max(best, dp[i]);
            }
            assertEquals(best, greedy.size());
        }
    }

    @Test
    void huffmanAndMatroidJobSchedulingWork() {
        String sample = "algorithms-engineering-handbook-huffman";
        Map<Character, Integer> freq = new HashMap<>();
        for (char c : sample.toCharArray()) freq.merge(c, 1, Integer::sum);
        var res = GreedyMatroid.buildHuffmanCodes(freq);
        var codeList = List.copyOf(res.codes().values());
        for (int i = 0; i < codeList.size(); i++)
            for (int j = 0; j < codeList.size(); j++)
                if (i != j) assertFalse(codeList.get(i).startsWith(codeList.get(j)));
        assertEquals(sample, GreedyMatroid.decodeHuffman(GreedyMatroid.encodeHuffman(sample, res.codes()), res.root()));

        var jobs = new GreedyMatroid.DeadlineJob[]{
                new GreedyMatroid.DeadlineJob(1, 2, 100),
                new GreedyMatroid.DeadlineJob(2, 1, 19),
                new GreedyMatroid.DeadlineJob(3, 2, 27),
                new GreedyMatroid.DeadlineJob(4, 1, 25),
                new GreedyMatroid.DeadlineJob(5, 3, 15)
        };
        var sched = GreedyMatroid.scheduleJobsWithDeadlines(jobs);
        assertEquals(142, sched.totalProfit());
    }
}
