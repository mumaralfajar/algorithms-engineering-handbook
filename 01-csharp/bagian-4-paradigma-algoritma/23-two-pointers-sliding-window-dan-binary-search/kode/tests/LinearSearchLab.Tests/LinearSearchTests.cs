using Xunit;
using LinearSearchLab;

namespace LinearSearchLab.Tests;

public sealed class LinearSearchTests
{
    [Fact]
    public void SlidingWindow_MatchesBruteForceOracle()
    {
        var rng = new Random(202623);
        for (int trial = 0; trial < 30; trial++)
        {
            int n = rng.Next(1, 50);
            var nums = Enumerable.Range(0, n).Select(_ => rng.Next(0, 25)).ToArray();
            long maxSum = rng.Next(0, 120);

            int brute = 0;
            for (int l = 0; l < n; l++)
            {
                long sum = 0;
                for (int r = l; r < n; r++)
                {
                    sum += nums[r];
                    if (sum <= maxSum) brute = Math.Max(brute, r - l + 1);
                }
            }
            Assert.Equal(brute, LinearSearchAlgorithms.LongestSubarraySumAtMost(nums, maxSum));
        }
    }

    [Fact]
    public void LowerUpperBoundAndBinarySearchOnAnswer_MatchOracle()
    {
        int[] sorted = [1, 2, 2, 2, 5, 8, 8, 10];
        Assert.Equal(1, LinearSearchAlgorithms.LowerBound(sorted, 2));
        Assert.Equal(4, LinearSearchAlgorithms.UpperBound(sorted, 2));
        Assert.Equal(sorted.Length, LinearSearchAlgorithms.LowerBound(sorted, 99));

        int[] weights = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
        Assert.Equal(15, LinearSearchAlgorithms.MinCapacityToShipWithinDays(weights, 5));
        Assert.Equal(55, LinearSearchAlgorithms.MinCapacityToShipWithinDays(weights, 1));
    }
}
