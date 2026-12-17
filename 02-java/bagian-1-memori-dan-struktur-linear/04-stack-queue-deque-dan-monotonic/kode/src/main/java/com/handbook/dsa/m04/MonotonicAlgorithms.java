package com.handbook.dsa.m04;

import java.util.Arrays;

public final class MonotonicAlgorithms {
    private MonotonicAlgorithms() {}

    public static int[] nextGreaterElements(int[] nums) {
        int[] result = new int[nums.length];
        Arrays.fill(result, -1);
        CircularDeque<Integer> stack = new CircularDeque<>(Math.max(8, nums.length));
        for (int i = 0; i < nums.length; i++) {
            while (!stack.isEmpty() && nums[stack.peekBack()] < nums[i]) {
                result[stack.popBack()] = nums[i];
            }
            stack.pushBack(i);
        }
        return result;
    }

    public static int[] slidingWindowMaximum(int[] nums, int k) {
        if (k <= 0 || k > nums.length) throw new IllegalArgumentException("k invalid");
        int[] result = new int[nums.length - k + 1];
        CircularDeque<Integer> dq = new CircularDeque<>(Math.max(8, k));
        for (int i = 0; i < nums.length; i++) {
            while (!dq.isEmpty() && dq.peekFront() <= i - k) {
                dq.popFront();
            }
            while (!dq.isEmpty() && nums[dq.peekBack()] <= nums[i]) {
                dq.popBack();
            }
            dq.pushBack(i);
            if (i >= k - 1) {
                result[i - k + 1] = nums[dq.peekFront()];
            }
        }
        return result;
    }

    public static long largestRectangleInHistogram(int[] heights) {
        long maxArea = 0;
        CircularDeque<Integer> stack = new CircularDeque<>();
        for (int i = 0; i <= heights.length; i++) {
            int currH = (i == heights.length) ? 0 : heights[i];
            while (!stack.isEmpty() && heights[stack.peekBack()] >= currH) {
                long h = heights[stack.popBack()];
                int left = stack.isEmpty() ? -1 : stack.peekBack();
                long width = i - left - 1L;
                maxArea = Math.max(maxArea, h * width);
            }
            stack.pushBack(i);
        }
        return maxArea;
    }
}
