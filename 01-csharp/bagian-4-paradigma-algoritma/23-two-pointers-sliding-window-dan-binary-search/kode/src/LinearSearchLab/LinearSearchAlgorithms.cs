namespace LinearSearchLab;

public static class LinearSearchAlgorithms
{
    /// <summary>
    /// Sliding Window O(n): panjang subarray kontigu terpanjang dengan jumlah <= maxSum (elemen >= 0).
    /// </summary>
    public static int LongestSubarraySumAtMost(ReadOnlySpan<int> nums, long maxSum)
    {
        if (maxSum < 0) return 0;
        int left = 0;
        long windowSum = 0;
        int best = 0;

        for (int right = 0; right < nums.Length; right++)
        {
            if (nums[right] < 0)
                throw new ArgumentOutOfRangeException(nameof(nums), "Elemen harus non-negatif untuk monotonisitas");
            windowSum += nums[right];
            while (windowSum > maxSum && left <= right)
            {
                windowSum -= nums[left];
                left++;
            }
            best = Math.Max(best, right - left + 1);
        }
        return best;
    }

    public static int LowerBound(ReadOnlySpan<int> sorted, int target)
    {
        int lo = 0, hi = sorted.Length;
        while (lo < hi)
        {
            int mid = lo + ((hi - lo) >>> 1);
            if (sorted[mid] < target) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }

    public static int UpperBound(ReadOnlySpan<int> sorted, int target)
    {
        int lo = 0, hi = sorted.Length;
        while (lo < hi)
        {
            int mid = lo + ((hi - lo) >>> 1);
            if (sorted[mid] <= target) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }

    /// <summary>
    /// Binary Search on Answer: kapasitas kapal minimum untuk mengirim seluruh paket dalam <= days hari.
    /// </summary>
    public static int MinCapacityToShipWithinDays(ReadOnlySpan<int> weights, int days)
    {
        if (weights.Length == 0 || days < 1) throw new ArgumentException("Input tidak valid");
        int lo = 0, hi = 0;
        foreach (int w in weights)
        {
            if (w <= 0) throw new ArgumentOutOfRangeException(nameof(weights));
            lo = Math.Max(lo, w);
            hi += w;
        }

        while (lo < hi)
        {
            int mid = lo + ((hi - lo) >>> 1);
            if (CanShip(weights, days, mid)) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }

    private static bool CanShip(ReadOnlySpan<int> weights, int maxDays, int capacity)
    {
        int daysUsed = 1;
        int currentLoad = 0;
        foreach (int w in weights)
        {
            if (currentLoad + w > capacity)
            {
                daysUsed++;
                currentLoad = 0;
            }
            currentLoad += w;
        }
        return daysUsed <= maxDays;
    }
}
