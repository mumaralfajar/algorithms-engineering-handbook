package com.handbook.dsa.m23;

public final class LinearSearchAlgorithms {
    private LinearSearchAlgorithms() {}

    public static int longestSubarraySumAtMost(int[] nums, long maxSum) {
        if (maxSum < 0) return 0;
        int left = 0, best = 0;
        long windowSum = 0;
        for (int right = 0; right < nums.length; right++) {
            if (nums[right] < 0) throw new IllegalArgumentException("Elemen harus >= 0");
            windowSum += nums[right];
            while (windowSum > maxSum && left <= right) {
                windowSum -= nums[left++];
            }
            best = Math.max(best, right - left + 1);
        }
        return best;
    }

    public static int lowerBound(int[] sorted, int target) {
        int lo = 0, hi = sorted.length;
        while (lo < hi) {
            int mid = lo + ((hi - lo) >>> 1);
            if (sorted[mid] < target) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }

    public static int upperBound(int[] sorted, int target) {
        int lo = 0, hi = sorted.length;
        while (lo < hi) {
            int mid = lo + ((hi - lo) >>> 1);
            if (sorted[mid] <= target) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }

    public static int minCapacityToShipWithinDays(int[] weights, int days) {
        if (weights.length == 0 || days < 1) throw new IllegalArgumentException("Input tidak valid");
        int lo = 0, hi = 0;
        for (int w : weights) {
            if (w <= 0) throw new IllegalArgumentException("Berat harus > 0");
            lo = Math.max(lo, w);
            hi += w;
        }
        while (lo < hi) {
            int mid = lo + ((hi - lo) >>> 1);
            if (canShip(weights, days, mid)) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }

    private static boolean canShip(int[] weights, int maxDays, int cap) {
        int used = 1, cur = 0;
        for (int w : weights) {
            if (cur + w > cap) { used++; cur = 0; }
            cur += w;
        }
        return used <= maxDays;
    }
}
