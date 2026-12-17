using System.Buffers;
using System.Runtime.InteropServices;

namespace CacheLocalityLab;

[StructLayout(LayoutKind.Sequential)]
public readonly record struct ParticleAoS(double X, double Y, double Z, double Mass, int Active);

/// <summary>
/// Struct of Arrays (SoA): memisahkan kolom panas (X, Active) dari data dingin agar muat penuh di cache line 64B.
/// </summary>
public sealed class ParticleSoA(int count)
{
    public double[] X { get; } = new double[count];
    public double[] Y { get; } = new double[count];
    public double[] Z { get; } = new double[count];
    public double[] Mass { get; } = new double[count];
    public int[] Active { get; } = new int[count];
}

public static class MatrixLayouts
{
    public static long SumRowMajor(ReadOnlySpan<int> matrix, int rows, int cols)
    {
        long sum = 0;
        for (int r = 0; r < rows; r++)
        {
            int rowOffset = r * cols;
            for (int c = 0; c < cols; c++)
            {
                sum += matrix[rowOffset + c];
            }
        }
        return sum;
    }

    public static long SumColumnMajor(ReadOnlySpan<int> matrix, int rows, int cols)
    {
        long sum = 0;
        for (int c = 0; c < cols; c++)
        {
            for (int r = 0; r < rows; r++)
            {
                sum += matrix[r * cols + c];
            }
        }
        return sum;
    }

    /// <summary>
    /// Cache-friendly tiled matrix transpose untuk matriks persegi n x n.
    /// </summary>
    public static void BlockedTranspose(ReadOnlySpan<int> src, Span<int> dst, int n, int blockSize = 32)
    {
        for (int r0 = 0; r0 < n; r0 += blockSize)
        {
            int rMax = Math.Min(r0 + blockSize, n);
            for (int c0 = 0; c0 < n; c0 += blockSize)
            {
                int cMax = Math.Min(c0 + blockSize, n);
                for (int r = r0; r < rMax; r++)
                {
                    int srcOff = r * n;
                    for (int c = c0; c < cMax; c++)
                    {
                        dst[c * n + r] = src[srcOff + c];
                    }
                }
            }
        }
    }

    public static double SumActiveX_AoS(ReadOnlySpan<ParticleAoS> items)
    {
        double sum = 0;
        for (int i = 0; i < items.Length; i++)
        {
            if (items[i].Active == 1) sum += items[i].X;
        }
        return sum;
    }

    public static double SumActiveX_SoA(ParticleSoA soa)
    {
        double sum = 0;
        int[] active = soa.Active;
        double[] x = soa.X;
        for (int i = 0; i < active.Length; i++)
        {
            if (active[i] == 1) sum += x[i];
        }
        return sum;
    }

    /// <summary>
    /// Meminjam buffer sementara dari ArrayPool tanpa alokasi heap berulang.
    /// </summary>
    public static long SumPrefixWithPooledBuffer(ReadOnlySpan<int> input)
    {
        int[] rented = ArrayPool<int>.Shared.Rent(input.Length);
        try
        {
            long total = 0;
            int running = 0;
            for (int i = 0; i < input.Length; i++)
            {
                running += input[i];
                rented[i] = running;
                total += rented[i];
            }
            return total;
        }
        finally
        {
            ArrayPool<int>.Shared.Return(rented, clearArray: false);
        }
    }
}
