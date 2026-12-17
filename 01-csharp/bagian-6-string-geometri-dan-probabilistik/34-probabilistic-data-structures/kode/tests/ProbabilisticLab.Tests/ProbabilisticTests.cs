using ProbabilisticLab;
using Xunit;

namespace ProbabilisticLab.Tests;

public sealed class ProbabilisticTests
{
    [Fact]
    public void BloomFilter_ZeroFalseNegativesAndBoundedFalsePositiveRate()
    {
        const int n = 2000;
        const double targetFpr = 0.01;
        var bf = new BloomFilter(n, targetFpr);

        for (int i = 0; i < n; i++)
        {
            bf.Add($"inserted-{i}");
        }
        for (int i = 0; i < n; i++)
        {
            Assert.True(bf.MightContain($"inserted-{i}"));
        }

        int falsePositives = 0;
        const int probes = 5000;
        for (int i = 0; i < probes; i++)
        {
            if (bf.MightContain($"absent-{i}")) falsePositives++;
        }
        double empiricalFpr = (double)falsePositives / probes;
        Assert.True(empiricalFpr <= targetFpr * 2.5, $"Empirical FPR terlalu tinggi: {empiricalFpr}");
    }

    [Fact]
    public void CountMinSketch_NeverUnderestimatesExactFrequency()
    {
        var cms = new CountMinSketch(epsilon: 0.002, delta: 0.001);
        var exact = new Dictionary<string, long>(StringComparer.Ordinal);

        for (int i = 0; i < 1000; i++)
        {
            string key = $"item-{i % 120}";
            long weight = (i % 15 == 0) ? 25 : 1;
            cms.Add(key, weight);
            exact[key] = exact.GetValueOrDefault(key) + weight;
        }

        foreach (var (key, count) in exact)
        {
            Assert.True(cms.Estimate(key) >= count);
        }
        Assert.True(cms.Estimate("item-0") >= exact["item-0"]);
    }

    [Fact]
    public void HyperLogLog_EstimatesCardinalityWithin5PercentAndIsIdempotent()
    {
        var hll = new HyperLogLog(precision: 12);
        const int uniqueCount = 20_000;
        for (int round = 0; round < 2; round++)
        {
            for (int i = 0; i < uniqueCount; i++)
            {
                hll.Add($"user-{i}");
            }
        }

        double est = hll.EstimateCardinality();
        double relError = Math.Abs(est - uniqueCount) / uniqueCount;
        Assert.True(relError < 0.05, $"Galat relatif HLL terlalu besar: {relError:P2} (est={est})");
    }
}
