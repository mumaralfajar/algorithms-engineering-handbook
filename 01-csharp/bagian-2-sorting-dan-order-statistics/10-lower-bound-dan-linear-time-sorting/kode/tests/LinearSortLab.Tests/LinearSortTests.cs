using LinearSortLab;
using Xunit;

namespace LinearSortLab.Tests;

public class LinearSortTests
{
    [Fact]
    public void CountingSort_ShouldBeStable()
    {
        var rng = new Random(10);
        var input = Enumerable.Range(0, 300)
            .Select(i => new KeyedRecord(rng.Next(0, 25), i))
            .ToArray();

        var sorted = LinearSorters.CountingSortStable(input, maxKey: 24);
        Assert.Equal(input.Length, sorted.Length);

        for (int i = 1; i < sorted.Length; i++)
        {
            Assert.True(sorted[i - 1].Key <= sorted[i].Key);
            if (sorted[i - 1].Key == sorted[i].Key)
            {
                Assert.True(sorted[i - 1].OriginalIndex < sorted[i].OriginalIndex);
            }
        }
    }

    [Fact]
    public void RadixSortInt32_ShouldMatchArraySortIncludingExtremesAndNegatives()
    {
        var rng = new Random(101);
        var list = Enumerable.Range(0, 2_000).Select(_ => rng.Next(int.MinValue, int.MaxValue)).ToList();
        list.AddRange([int.MinValue, -1, 0, 1, int.MaxValue]);

        int[] actual = list.ToArray();
        int[] expected = list.ToArray();

        LinearSorters.RadixSortInt32(actual);
        Array.Sort(expected);
        Assert.Equal(expected, actual);
    }

    [Fact]
    public void BucketSortUnitInterval_ShouldMatchArraySort()
    {
        var rng = new Random(102);
        double[] actual = Enumerable.Range(0, 5_000).Select(_ => rng.NextDouble()).ToArray();
        double[] expected = actual.ToArray();

        LinearSorters.BucketSortUnitInterval(actual);
        Array.Sort(expected);
        Assert.Equal(expected, actual);
    }
}
