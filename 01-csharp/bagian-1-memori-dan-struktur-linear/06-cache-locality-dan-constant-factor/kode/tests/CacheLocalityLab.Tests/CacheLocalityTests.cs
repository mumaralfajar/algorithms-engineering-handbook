using CacheLocalityLab;
using Xunit;

namespace CacheLocalityLab.Tests;

public class CacheLocalityTests
{
    [Fact]
    public void RowMajorAndColumnMajor_ShouldProduceIdenticalSum()
    {
        const int rows = 128;
        const int cols = 256;
        var mat = Enumerable.Range(1, rows * cols).ToArray();

        long rowSum = MatrixLayouts.SumRowMajor(mat, rows, cols);
        long colSum = MatrixLayouts.SumColumnMajor(mat, rows, cols);
        Assert.Equal(rowSum, colSum);
    }

    [Fact]
    public void BlockedTranspose_ShouldMatchExactTranspose()
    {
        const int n = 97; // bukan kelipatan blockSize 32 untuk menguji boundary
        var src = Enumerable.Range(0, n * n).ToArray();
        var dst = new int[n * n];

        MatrixLayouts.BlockedTranspose(src, dst, n, blockSize: 32);

        for (int r = 0; r < n; r++)
        {
            for (int c = 0; c < n; c++)
            {
                Assert.Equal(src[r * n + c], dst[c * n + r]);
            }
        }
    }

    [Fact]
    public void AoSAndSoA_ShouldProduceIdenticalActiveSum()
    {
        const int n = 1000;
        var aos = new ParticleAoS[n];
        var soa = new ParticleSoA(n);
        for (int i = 0; i < n; i++)
        {
            int active = (i % 3 == 0) ? 1 : 0;
            double x = i * 1.25;
            aos[i] = new ParticleAoS(x, i, i, 2.0, active);
            soa.X[i] = x;
            soa.Active[i] = active;
        }

        Assert.Equal(MatrixLayouts.SumActiveX_AoS(aos), MatrixLayouts.SumActiveX_SoA(soa), precision: 6);
    }

    [Fact]
    public void SumPrefixWithPooledBuffer_ShouldComputeExactTotal()
    {
        int[] data = [1, 2, 3, 4];
        // Prefix sums: 1, 3, 6, 10 => sum = 20
        Assert.Equal(20, MatrixLayouts.SumPrefixWithPooledBuffer(data));
    }
}
