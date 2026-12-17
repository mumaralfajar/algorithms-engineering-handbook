package com.handbook.dsa.advstring;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Random;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;

final class AdvancedStringTest {
    @Test
    void differentialOracleAhoCorasickMatchesNaiveMultiPattern() {
        List<String> patterns = List.of("he", "she", "his", "hers", "a", "aa", "aaa");
        var ac = AhoCorasickAutomaton.build(patterns);
        String text = "ushersaaahehis";

        List<AhoCorasickAutomaton.PatternMatch> expected = new ArrayList<>();
        for (int pIdx = 0; pIdx < patterns.size(); pIdx++) {
            String pat = patterns.get(pIdx);
            for (int i = 0; i <= text.length() - pat.length(); i++) {
                if (text.regionMatches(i, pat, 0, pat.length())) {
                    expected.add(new AhoCorasickAutomaton.PatternMatch(i, pIdx));
                }
            }
        }
        expected.sort(Comparator.comparingInt(AhoCorasickAutomaton.PatternMatch::startIndex)
                .thenComparingInt(AhoCorasickAutomaton.PatternMatch::patternIndex));

        assertEquals(expected, ac.findAllMatches(text));
    }

    @Test
    void differentialOracleSuffixArrayAndKasaiLcpMatchNaive() {
        Random rng = new Random(202632L);
        List<String> samples = new ArrayList<>(List.of("banana", "mississippi", "aaaaaa"));
        for (int tc = 0; tc < 25; tc++) {
            int n = 2 + rng.nextInt(43);
            StringBuilder sb = new StringBuilder(n);
            for (int i = 0; i < n; i++) sb.append((char) ('a' + rng.nextInt(4)));
            samples.add(sb.toString());
        }

        for (String s : samples) {
            int[] expectedSa = IntStream.range(0, s.length())
                    .boxed()
                    .sorted(Comparator.comparing(s::substring))
                    .mapToInt(Integer::intValue)
                    .toArray();
            int[] sa = SuffixArrayAlgorithms.buildSuffixArray(s);
            assertArrayEquals(expectedSa, sa);

            int[] expectedLcp = new int[s.length() - 1];
            for (int i = 0; i < s.length() - 1; i++) {
                String a = s.substring(sa[i]);
                String b = s.substring(sa[i + 1]);
                int k = 0;
                while (k < a.length() && k < b.length() && a.charAt(k) == b.charAt(k)) k++;
                expectedLcp[i] = k;
            }
            assertArrayEquals(expectedLcp, SuffixArrayAlgorithms.buildLcpArray(s, sa));
        }
    }
}
