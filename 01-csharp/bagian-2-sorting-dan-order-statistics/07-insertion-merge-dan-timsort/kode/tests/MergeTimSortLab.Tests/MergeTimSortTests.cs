using MergeTimSortLab;
using Xunit;

namespace MergeTimSortLab.Tests;

public class MergeTimSortTests
{
    private readonly record struct Item(int Key, int OriginalIndex);

    [Fact]
    public void AllThreeSorts_ShouldBeStableOnDuplicateKeys()
    {
        var rng = new Random(7);
        var source = Enumerable.Range(0, 300)
            .Select(idx => new Item(rng.Next(20), idx))
            .ToArray();

        Comparison<Item> byKey = (a, b) => a.Key.CompareTo(b.Key);

        var a1 = source.ToArray();
        var a2 = source.ToArray();
        var a3 = source.ToArray();

        SortingAlgorithms.InsertionSort(a1.AsSpan(), byKey);
        SortingAlgorithms.MergeSort(a2.AsSpan(), byKey);
        SortingAlgorithms.MiniTimSort(a3.AsSpan(), byKey);

        foreach (var arr in new[] { a1, a2, a3 })
        {
            for (int i = 1; i < arr.Length; i++)
            {
                Assert.True(arr[i - 1].Key <= arr[i].Key);
                if (arr[i - 1].Key == arr[i].Key)
                {
                    Assert.True(arr[i - 1].OriginalIndex < arr[i].OriginalIndex,
                        "Urutan relatif duplikat rusak (tidak stabil).");
                }
            }
        }
    }

    [Theory]
    [InlineData(0)]
    [InlineData(1)]
    [InlineData(17)]
    [InlineData(500)]
    public void MergeSortAndMiniTimSort_ShouldMatchArraySortOracleAcrossPatterns(int size)
    {
        var rng = new Random(70 + size);
        int[][] inputs =
        [
            Enumerable.Range(0, size).Select(_ => rng.Next(-1000, 1000)).ToArray(),
            Enumerable.Range(0, size).ToArray(),
            Enumerable.Range(0, size).Reverse().ToArray(),
            Enumerable.Repeat(42, size).ToArray(),
        ];

        foreach (var input in inputs)
        {
            int[] expected = input.ToArray();
            Array.Sort(expected);

            int[] m = input.ToArray();
            int[] t = input.ToArray();
            SortingAlgorithms.MergeSort(m.AsSpan(), (a, b) => a.CompareTo(b));
            SortingAlgorithms.MiniTimSort(t.AsSpan(), (a, b) => a.CompareTo(b));

            Assert.Equal(expected, m);
            Assert.Equal(expected, t);
        }
    }

    [Fact]
    public void CountInversions_ShouldMatchBruteForceOracle()
    {
        var rng = new Random(77);
        int[] arr = Enumerable.Range(0, 150).Select(_ => rng.Next(50)).ToArray();

        long brute = 0;
        for (int i = 0; i < arr.Length; i++)
        {
            for (int j = i + 1; j < arr.Length; j++)
            {
                if (arr[i] > arr[j]) brute++;
            }
        }

        Assert.Equal(brute, SortingAlgorithms.CountInversions(arr));
    }
}
