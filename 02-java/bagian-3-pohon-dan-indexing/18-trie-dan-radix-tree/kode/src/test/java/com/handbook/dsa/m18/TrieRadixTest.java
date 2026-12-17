package com.handbook.dsa.m18;

import org.junit.jupiter.api.Test;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;
import static org.junit.jupiter.api.Assertions.*;

final class TrieRadixTest {
    @Test
    void edgeSplittingMergingAndPrefixLookup() {
        var radix = new RadixTree<Integer>();
        var trie = new StandardTrie<Integer>();
        String[] words = {"", "romane", "romanus", "romulus", "rubens", "ruber", "rubicon", "rubicundus"};
        for (int i = 0; i < words.length; i++) {
            radix.put(words[i], i + 1);
            trie.put(words[i], i + 1);
        }
        radix.assertInvariants();
        assertEquals(trie.startsWith("rub"), radix.startsWith("rub"));
        assertEquals(trie.startsWith("rom"), radix.startsWith("rom"));

        assertTrue(radix.remove("romulus"));
        assertTrue(radix.remove("romane"));
        radix.assertInvariants();
        assertEquals(List.of(Map.entry("romanus", 3)), radix.startsWith("rom"));
    }

    @Test
    void fuzzDifferentialOracleMatchesHashMap() {
        var rng = new Random(202618L);
        var sut = new RadixTree<Integer>();
        var oracle = new HashMap<String, Integer>();
        String[] tokens = {"a", "b", "c", "ab", "ba", "ca"};

        for (int step = 0; step < 2000; step++) {
            int len = rng.nextInt(5);
            var sb = new StringBuilder();
            for (int i = 0; i < len; i++) sb.append(tokens[rng.nextInt(tokens.length)]);
            String key = sb.toString();

            int op = rng.nextInt(100);
            if (op < 55) {
                int val = rng.nextInt(10_000);
                sut.put(key, val);
                oracle.put(key, val);
            } else if (op < 80) {
                assertEquals(oracle.remove(key) != null, sut.remove(key));
            } else {
                assertEquals(oracle.get(key), sut.get(key));
            }
            if (step % 200 == 0) {
                sut.assertInvariants();
                assertEquals(oracle.size(), sut.size());
            }
        }
        sut.assertInvariants();
    }
}
