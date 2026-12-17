package com.handbook.dsa.advstring;

import java.util.Arrays;

public final class SuffixArrayAlgorithms {
    private SuffixArrayAlgorithms() {}

    public static int[] buildSuffixArray(String s) {
        int n = s.length();
        if (n == 0) return new int[0];
        if (n == 1) return new int[] {0};

        int[] sa = new int[n];
        int[] rk = new int[n];
        int[] tmp = new int[n];

        int alphabet = 256;
        for (int i = 0; i < n; i++) {
            int c = s.charAt(i);
            if (c >= alphabet) alphabet = c + 1;
        }
        int[] cnt = new int[Math.max(alphabet, n)];

        for (int i = 0; i < n; i++) {
            rk[i] = s.charAt(i);
            cnt[rk[i]]++;
        }
        for (int i = 1; i < alphabet; i++) cnt[i] += cnt[i - 1];
        for (int i = n - 1; i >= 0; i--) sa[--cnt[rk[i]]] = i;

        for (int k = 1; k < n; k <<= 1) {
            int p = 0;
            for (int i = n - k; i < n; i++) tmp[p++] = i;
            for (int i = 0; i < n; i++) {
                if (sa[i] >= k) tmp[p++] = sa[i] - k;
            }

            int classes = Math.max(alphabet, n);
            if (cnt.length < classes) cnt = new int[classes];
            Arrays.fill(cnt, 0, classes, 0);

            for (int i = 0; i < n; i++) cnt[rk[tmp[i]]]++;
            for (int i = 1; i < classes; i++) cnt[i] += cnt[i - 1];
            for (int i = n - 1; i >= 0; i--) {
                int idx = tmp[i];
                sa[--cnt[rk[idx]]] = idx;
            }

            tmp[sa[0]] = 0;
            int rankCount = 1;
            for (int i = 1; i < n; i++) {
                int cur = sa[i];
                int prev = sa[i - 1];
                int cur2 = cur + k < n ? rk[cur + k] : -1;
                int prev2 = prev + k < n ? rk[prev + k] : -1;
                if (rk[cur] != rk[prev] || cur2 != prev2) rankCount++;
                tmp[cur] = rankCount - 1;
            }
            System.arraycopy(tmp, 0, rk, 0, n);
            alphabet = rankCount;
            if (rankCount == n) break;
        }

        return sa;
    }

    public static int[] buildLcpArray(String s, int[] sa) {
        int n = s.length();
        if (n <= 1) return new int[0];

        int[] rank = new int[n];
        for (int i = 0; i < n; i++) rank[sa[i]] = i;

        int[] lcp = new int[n - 1];
        int k = 0;
        for (int i = 0; i < n; i++) {
            int r = rank[i];
            if (r == n - 1) {
                k = 0;
                continue;
            }
            int j = sa[r + 1];
            while (i + k < n && j + k < n && s.charAt(i + k) == s.charAt(j + k)) k++;
            lcp[r] = k;
            if (k > 0) k--;
        }
        return lcp;
    }
}
