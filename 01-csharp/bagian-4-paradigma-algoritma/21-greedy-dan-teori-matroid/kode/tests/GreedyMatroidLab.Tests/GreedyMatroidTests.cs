using Xunit;
using GreedyMatroidLab;

namespace GreedyMatroidLab.Tests;

public sealed class GreedyMatroidTests
{
    [Fact]
    public void IntervalScheduling_MatchesDpOracle()
    {
        var rng = new Random(202621);
        for (int trial = 0; trial < 20; trial++)
        {
            int n = 25;
            var intervals = new Interval[n];
            for (int i = 0; i < n; i++)
            {
                int s = rng.Next(0, 60);
                int e = s + rng.Next(1, 15);
                intervals[i] = new Interval(s, e);
            }

            var greedy = GreedyMatroid.MaxNonOverlappingIntervals(intervals);
            for (int i = 1; i < greedy.Count; i++)
                Assert.True(greedy[i - 1].End <= greedy[i].Start);

            // DP oracle O(n^2) pada interval terurut
            var sorted = intervals.OrderBy(x => x.End).ToArray();
            var dp = new int[n];
            for (int i = 0; i < n; i++)
            {
                dp[i] = 1;
                for (int j = 0; j < i; j++)
                {
                    if (sorted[j].End <= sorted[i].Start)
                        dp[i] = Math.Max(dp[i], dp[j] + 1);
                }
            }
            Assert.Equal(dp.Max(), greedy.Count);
        }
    }

    [Fact]
    public void HuffmanCoding_IsPrefixFreeAndLossless()
    {
        string sample = "algorithms-engineering-handbook-huffman-test-string";
        var freq = sample.GroupBy(c => c).ToDictionary(g => g.Key, g => g.Count());
        var (root, codes) = GreedyMatroid.BuildHuffmanCodes(freq);

        var codeList = codes.Values.ToList();
        for (int i = 0; i < codeList.Count; i++)
            for (int j = 0; j < codeList.Count; j++)
                if (i != j)
                    Assert.False(codeList[i].StartsWith(codeList[j], StringComparison.Ordinal));

        string encoded = GreedyMatroid.EncodeHuffman(sample, codes);
        string decoded = GreedyMatroid.DecodeHuffman(encoded, root);
        Assert.Equal(sample, decoded);
    }

    [Fact]
    public void JobSchedulingMatroid_SelectsMaxProfitSchedule()
    {
        DeadlineJob[] jobs = [new(1, 2, 100), new(2, 1, 19), new(3, 2, 27), new(4, 1, 25), new(5, 3, 15)];
        var (profit, chosen) = GreedyMatroid.ScheduleJobsWithDeadlines(jobs);
        Assert.Equal(142, profit);
        Assert.Equal([1, 3, 5], chosen.OrderBy(x => x).ToArray());
    }
}
