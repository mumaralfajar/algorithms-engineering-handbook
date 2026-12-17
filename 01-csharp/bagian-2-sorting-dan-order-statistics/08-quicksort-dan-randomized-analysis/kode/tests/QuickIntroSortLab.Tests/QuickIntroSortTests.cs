using QuickIntroSortLab;
using Xunit;

namespace QuickIntroSortLab.Tests;

public class QuickIntroSortTests
{
    [Theory]
    [InlineData(0)]
    [InlineData(1)]
    [InlineData(2)]
    [InlineData(19)]
    [InlineData(600)]
    public void AllVariants_ShouldMatchArraySortOracleAcrossPatterns(int size)
    {
        var rng = new Random(800 + size);
        int[][] patterns =
        [
            Enumerable.Range(0, size).Select(_ => rng.Next(-5000, 5000)).ToArray(),
            Enumerable.Range(0, size).ToArray(),
            Enumerable.Range(0, size).Reverse().ToArray(),
            Enumerable.Range(0, size).Select(_ => rng.Next(3)).ToArray(),
        ];

        foreach (var src in patterns)
        {
            int[] expected = src.ToArray();
            Array.Sort(expected);

            int[] a1 = src.ToArray();
            int[] a2 = src.ToArray();
            int[] a3 = src.ToArray();
            int[] a4 = src.ToArray();

            QuickSortVariants.QuickSortLomuto(a1);
            QuickSortVariants.QuickSortHoare(a2);
            QuickSortVariants.QuickSort3Way(a3);
            QuickSortVariants.IntroSort(a4);

            Assert.Equal(expected, a1);
            Assert.Equal(expected, a2);
            Assert.Equal(expected, a3);
            Assert.Equal(expected, a4);
        }
    }

    [Fact]
    public void QuickSort3Way_ShouldSortAllDuplicatesInLinearComparisons()
    {
        int[] dups = Enumerable.Repeat(7, 5_000).ToArray();
        long cmp3Way = QuickSortVariants.QuickSort3Way(dups);
        // Pada 3-way partition dengan semua elemen sama, cukup 1 pass (4999 perbandingan)
        Assert.True(cmp3Way < 5_050, $"3-way pada semua duplikat melakukan {cmp3Way} perbandingan.");
    }
}
