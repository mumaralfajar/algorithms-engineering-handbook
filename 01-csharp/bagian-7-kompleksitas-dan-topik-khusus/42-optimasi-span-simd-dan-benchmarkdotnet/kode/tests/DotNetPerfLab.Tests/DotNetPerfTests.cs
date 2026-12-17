using DotNetPerfLab;
using Xunit;

namespace DotNetPerfLab.Tests;

public sealed class DotNetPerfTests
{
    [Fact]
    public void SumCsvIntegersZeroAlloc_ParsesAccuratelyWithZeroHeapAllocation()
    {
        const string csv = "10, -3, 42, 0, 100, -9";
        // Warm-up JIT sebelum mengukur alokasi thread saat ini
        Assert.Equal(140L, DotNetPerfKernels.SumCsvIntegersZeroAlloc(csv));

        long before = GC.GetAllocatedBytesForCurrentThread();
        long result = DotNetPerfKernels.SumCsvIntegersZeroAlloc(csv);
        long after = GC.GetAllocatedBytesForCurrentThread();

        Assert.Equal(140L, result);
        Assert.Equal(0L, after - before);
    }

    [Fact]
    public void DifferentialOracle_DotProductSimdMatchesScalarAcrossAllTailLengths()
    {
        var rng = new Random(202642);
        foreach (int len in new[] { 0, 1, 7, 13, 64, 1025 })
        {
            var a = new double[len];
            var b = new double[len];
            for (int i = 0; i < len; i++)
            {
                a[i] = rng.NextDouble() * 20.0 - 10.0;
                b[i] = rng.NextDouble() * 20.0 - 10.0;
            }

            double scalar = DotNetPerfKernels.DotProductScalar(a, b);
            double simd = DotNetPerfKernels.DotProductSimd(a, b);
            Assert.True(Math.Abs(scalar - simd) <= 1e-9);
        }
    }

    [Fact]
    public void NormalizeWithArrayPool_ProducesUnitL2Norm()
    {
        double[] v = [3.0, 4.0, 0.0, 12.0];
        double[] normalized = DotNetPerfKernels.NormalizeWithArrayPool(v);
        double normSq = DotNetPerfKernels.DotProductSimd(normalized, normalized);
        Assert.True(Math.Abs(normSq - 1.0) <= 1e-12);
    }
}
