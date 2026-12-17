namespace LinearDequeLab;

public static class MonotonicAlgorithms
{
    /// <summary>
    /// Mengembalikan nilai elemen pertama di kanan yang lebih besar dari nums[i], atau -1 jika tidak ada.
    /// Kompleksitas: O(n) waktu & O(n) ruang via Monotonic Decreasing Stack.
    /// </summary>
    public static int[] NextGreaterElements(ReadOnlySpan<int> nums)
    {
        var result = new int[nums.Length];
        Array.Fill(result, -1);
        var stack = new CircularDeque<int>(Math.Max(8, nums.Length));

        for (int i = 0; i < nums.Length; i++)
        {
            while (stack.Count > 0 && nums[stack.PeekBack()] < nums[i])
            {
                result[stack.PopBack()] = nums[i];
            }
            stack.PushBack(i);
        }
        return result;
    }

    /// <summary>
    /// Nilai maksimum pada setiap jendela geser berukuran k.
    /// Kompleksitas: O(n) waktu via Monotonic Decreasing Deque.
    /// </summary>
    public static int[] SlidingWindowMaximum(ReadOnlySpan<int> nums, int k)
    {
        if (k <= 0 || k > nums.Length) throw new ArgumentOutOfRangeException(nameof(k));
        var result = new int[nums.Length - k + 1];
        var deque = new CircularDeque<int>(Math.Max(8, k));

        for (int i = 0; i < nums.Length; i++)
        {
            while (deque.Count > 0 && deque.PeekFront() <= i - k)
            {
                deque.PopFront();
            }
            while (deque.Count > 0 && nums[deque.PeekBack()] <= nums[i])
            {
                deque.PopBack();
            }
            deque.PushBack(i);
            if (i >= k - 1)
            {
                result[i - k + 1] = nums[deque.PeekFront()];
            }
        }
        return result;
    }

    /// <summary>
    /// Luas persegi panjang terbesar pada histogram.
    /// Kompleksitas: O(n) via Monotonic Increasing Stack.
    /// </summary>
    public static long LargestRectangleInHistogram(ReadOnlySpan<int> heights)
    {
        long maxArea = 0;
        var stack = new CircularDeque<int>();

        for (int i = 0; i <= heights.Length; i++)
        {
            int currH = i == heights.Length ? 0 : heights[i];
            while (stack.Count > 0 && heights[stack.PeekBack()] >= currH)
            {
                long h = heights[stack.PopBack()];
                int left = stack.Count == 0 ? -1 : stack.PeekBack();
                long width = i - left - 1;
                long area = h * width;
                if (area > maxArea) maxArea = area;
            }
            stack.PushBack(i);
        }
        return maxArea;
    }
}
