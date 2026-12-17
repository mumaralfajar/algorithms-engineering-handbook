package com.handbook.dsa.m24;

import java.math.BigInteger;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public final class DpOptimizations {
    private DpOptimizations() {}

    public static long meetInTheMiddleMaxSubsetSum(long[] nums, long limit) {
        int mid = nums.length / 2;
        long[] left = buildSortedSubsetSums(Arrays.copyOfRange(nums, 0, mid));
        long[] right = buildSortedSubsetSums(Arrays.copyOfRange(nums, mid, nums.length));

        long best = 0;
        int rIdx = right.length - 1;
        for (long ls : left) {
            if (ls > limit) break;
            while (rIdx >= 0 && ls + right[rIdx] > limit) rIdx--;
            if (rIdx >= 0) best = Math.max(best, ls + right[rIdx]);
        }
        return best;
    }

    private static long[] buildSortedSubsetSums(long[] part) {
        long[] sums = new long[1 << part.length];
        for (int i = 0; i < part.length; i++) {
            int stride = 1 << i;
            long val = part[i];
            for (int m = 0; m < stride; m++) sums[m + stride] = sums[m] + val;
        }
        Arrays.sort(sums);
        return sums;
    }

    public static final class MonotonicConvexHullTrick {
        private record Line(long m, long b) {}
        private final List<Line> lines = new ArrayList<>();
        private int ptr;

        public void addLine(long m, long b) {
            var next = new Line(m, b);
            while (lines.size() >= 2 && isRedundant(lines.get(lines.size() - 2), lines.get(lines.size() - 1), next)) {
                lines.remove(lines.size() - 1);
            }
            lines.add(next);
            if (ptr >= lines.size()) ptr = Math.max(0, lines.size() - 1);
        }

        public long queryMin(long x) {
            if (lines.isEmpty()) throw new IllegalStateException("Hull kosong");
            while (ptr + 1 < lines.size() && eval(lines.get(ptr + 1), x) <= eval(lines.get(ptr), x)) {
                ptr++;
            }
            return eval(lines.get(ptr), x);
        }

        private static long eval(Line l, long x) {
            return l.m() * x + l.b();
        }

        private static boolean isRedundant(Line l1, Line l2, Line l3) {
            BigInteger lhs = BigInteger.valueOf(l3.b() - l1.b()).multiply(BigInteger.valueOf(l1.m() - l2.m()));
            BigInteger rhs = BigInteger.valueOf(l2.b() - l1.b()).multiply(BigInteger.valueOf(l1.m() - l3.m()));
            return lhs.compareTo(rhs) <= 0;
        }
    }

    public static long partitionArrayMinSquaredSum(long[] nums, int k) {
        int n = nums.length;
        if (k < 1 || k > n) throw new IllegalArgumentException("k tidak valid");
        long[] prefix = new long[n + 1];
        for (int i = 0; i < n; i++) prefix[i + 1] = prefix[i] + nums[i];

        long[] prev = new long[n + 1];
        long[] curr = new long[n + 1];
        for (int i = 1; i <= n; i++) prev[i] = prefix[i] * prefix[i];

        for (int layer = 2; layer <= k; layer++) {
            Arrays.fill(curr, Long.MAX_VALUE);
            solveDnc(layer, n, layer - 1, n - 1, prev, curr, prefix);
            long[] tmp = prev; prev = curr; curr = tmp;
        }
        return prev[n];
    }

    private static void solveDnc(
            int lLo, int lHi, int oLo, int oHi, long[] prev, long[] curr, long[] prefix) {
        if (lLo > lHi) return;
        int mid = lLo + ((lHi - lLo) >>> 1);
        long bestVal = Long.MAX_VALUE;
        int bestOpt = oLo;
        int maxSplit = Math.min(mid - 1, oHi);

        for (int p = oLo; p <= maxSplit; p++) {
            long s = prefix[mid] - prefix[p];
            long cand = prev[p] + s * s;
            if (cand < bestVal) {
                bestVal = cand;
                bestOpt = p;
            }
        }
        curr[mid] = bestVal;
        solveDnc(lLo, mid - 1, oLo, bestOpt, prev, curr, prefix);
        solveDnc(mid + 1, lHi, bestOpt, oHi, prev, curr, prefix);
    }
}
