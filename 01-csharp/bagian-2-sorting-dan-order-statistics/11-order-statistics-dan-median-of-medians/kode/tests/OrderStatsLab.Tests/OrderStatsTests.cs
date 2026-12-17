using OrderStatsLab;
using Xunit;

namespace OrderStatsLab.Tests;

public class OrderStatsTests
{
    [Fact]
    public void QuickSelectAndBfprt_ShouldMatchArraySortOracleAcrossSizesAndPatterns()
    {
        var rng = new Random(110);
        for (int trial = 0; trial < 120; trial++)
        {
            int n = rng.Next(1, 220);
            int[] baseArr = (trial % 4) switch
            {
                0 => Enumerable.Range(0, n).Select(_ => rng.Next(-500, 500)).ToArray(),
                1 => Enumerable.Range(0, n).Reverse().ToArray(),
                2 => Enumerable.Repeat(7, n).ToArray(),
                _ => Enumerable.Range(0, n).Select(_ => rng.Next(5)).ToArray(),
            };

            int[] sorted = baseArr.ToArray();
            Array.Sort(sorted);

            int[] ks = [0, n / 2, n - 1, rng.Next(n)];
            foreach (int k in ks)
            {
                int q = SelectionAlgorithms.QuickSelect(baseArr.ToArray(), k);
                int b = SelectionAlgorithms.MedianOfMediansSelect(baseArr.ToArray(), k);
                Assert.Equal(sorted[k], q);
                Assert.Equal(sorted[k], b);
            }
        }
    }
}
