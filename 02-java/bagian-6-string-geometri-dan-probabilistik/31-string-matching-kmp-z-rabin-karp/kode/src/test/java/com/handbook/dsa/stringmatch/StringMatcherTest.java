package com.handbook.dsa.stringmatch;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import org.junit.jupiter.api.Test;

final class StringMatcherTest {
    private static List<Integer> naiveSearch(String text, String pattern) {
        List<Integer> res = new ArrayList<>();
        if (pattern.isEmpty() || pattern.length() > text.length()) return res;
        for (int i = 0; i <= text.length() - pattern.length(); i++) {
            if (text.regionMatches(i, pattern, 0, pattern.length())) {
                res.add(i);
            }
        }
        return res;
    }

    @Test
    void differentialOracleKmpZAndRabinKarpMatchNaive() {
        Random rng = new Random(202631L);
        for (int tc = 0; tc < 40; tc++) {
            int n = 1 + rng.nextInt(120);
            int m = 1 + rng.nextInt(7);
            StringBuilder tb = new StringBuilder(n);
            StringBuilder pb = new StringBuilder(m);
            for (int i = 0; i < n; i++) tb.append((char) ('a' + rng.nextInt(2)));
            for (int i = 0; i < m; i++) pb.append((char) ('a' + rng.nextInt(2)));

            String text = tb.toString();
            String pat = pb.toString();
            List<Integer> expected = naiveSearch(text, pat);

            assertEquals(expected, StringMatcher.kmpSearch(text, pat));
            assertEquals(expected, StringMatcher.zAlgorithmSearch(text, pat));
            assertEquals(expected, StringMatcher.rabinKarpSearch(text, pat));
        }
    }

    @Test
    void edgeCasesOverlappingEmptyAndLongPattern() {
        assertEquals(List.of(0, 1, 2, 3), StringMatcher.kmpSearch("aaaaa", "aa"));
        assertEquals(List.of(0, 1, 2, 3), StringMatcher.zAlgorithmSearch("aaaaa", "aa"));
        assertEquals(List.of(0, 1, 2, 3), StringMatcher.rabinKarpSearch("aaaaa", "aa"));

        assertTrue(StringMatcher.kmpSearch("abc", "").isEmpty());
        assertTrue(StringMatcher.kmpSearch("abc", "abcdef").isEmpty());
        assertTrue(StringMatcher.zAlgorithmSearch("abc", "abcdef").isEmpty());
        assertTrue(StringMatcher.rabinKarpSearch("abc", "abcdef").isEmpty());
    }
}
