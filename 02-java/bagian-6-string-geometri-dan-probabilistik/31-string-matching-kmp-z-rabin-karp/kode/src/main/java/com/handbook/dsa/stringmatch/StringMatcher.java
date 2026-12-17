package com.handbook.dsa.stringmatch;

import java.util.ArrayList;
import java.util.List;

public final class StringMatcher {
    private StringMatcher() {}

    public static int[] computePrefixFunction(String pattern) {
        int m = pattern.length();
        int[] pi = new int[m];
        for (int i = 1; i < m; i++) {
            int j = pi[i - 1];
            while (j > 0 && pattern.charAt(i) != pattern.charAt(j)) {
                j = pi[j - 1];
            }
            if (pattern.charAt(i) == pattern.charAt(j)) {
                j++;
            }
            pi[i] = j;
        }
        return pi;
    }

    public static List<Integer> kmpSearch(String text, String pattern) {
        List<Integer> matches = new ArrayList<>();
        int m = pattern.length();
        int n = text.length();
        if (m == 0 || m > n) return matches;

        int[] pi = computePrefixFunction(pattern);
        int j = 0;
        for (int i = 0; i < n; i++) {
            while (j > 0 && text.charAt(i) != pattern.charAt(j)) {
                j = pi[j - 1];
            }
            if (text.charAt(i) == pattern.charAt(j)) {
                j++;
            }
            if (j == m) {
                matches.add(i - m + 1);
                j = pi[j - 1];
            }
        }
        return matches;
    }

    public static int[] computeZArray(int[] sequence) {
        int n = sequence.length;
        int[] z = new int[n];
        int l = 0;
        int r = 0;
        for (int i = 1; i < n; i++) {
            if (i <= r) {
                z[i] = Math.min(r - i + 1, z[i - l]);
            }
            while (i + z[i] < n && sequence[z[i]] == sequence[i + z[i]]) {
                z[i]++;
            }
            if (i + z[i] - 1 > r) {
                l = i;
                r = i + z[i] - 1;
            }
        }
        return z;
    }

    public static List<Integer> zAlgorithmSearch(String text, String pattern) {
        List<Integer> matches = new ArrayList<>();
        int m = pattern.length();
        int n = text.length();
        if (m == 0 || m > n) return matches;

        int[] combined = new int[m + 1 + n];
        for (int i = 0; i < m; i++) combined[i] = pattern.charAt(i);
        combined[m] = -1;
        for (int i = 0; i < n; i++) combined[m + 1 + i] = text.charAt(i);

        int[] z = computeZArray(combined);
        for (int i = m + 1; i < combined.length; i++) {
            if (z[i] == m) {
                matches.add(i - m - 1);
            }
        }
        return matches;
    }

    public static List<Integer> rabinKarpSearch(String text, String pattern) {
        final long mod = 1_000_000_007L;
        final long base = 911_382_323L;

        List<Integer> matches = new ArrayList<>();
        int m = pattern.length();
        int n = text.length();
        if (m == 0 || m > n) return matches;

        long patHash = 0;
        long winHash = 0;
        long highPow = 1;

        for (int i = 0; i < m - 1; i++) {
            highPow = (highPow * base) % mod;
        }
        for (int i = 0; i < m; i++) {
            patHash = (patHash * base + pattern.charAt(i) + 1) % mod;
            winHash = (winHash * base + text.charAt(i) + 1) % mod;
        }

        for (int i = 0; i <= n - m; i++) {
            if (winHash == patHash && text.regionMatches(i, pattern, 0, m)) {
                matches.add(i);
            }
            if (i < n - m) {
                long removed = ((text.charAt(i) + 1L) * highPow) % mod;
                winHash = (winHash - removed + mod) % mod;
                winHash = (winHash * base + text.charAt(i + m) + 1) % mod;
            }
        }
        return matches;
    }
}
