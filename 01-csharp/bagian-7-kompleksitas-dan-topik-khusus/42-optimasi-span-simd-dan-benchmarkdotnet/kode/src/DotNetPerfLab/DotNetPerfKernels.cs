using System.Buffers;
using System.Numerics;

namespace DotNetPerfLab;

public static class DotNetPerfKernels
{
    /// <summary>
    /// Menjumlahkan bilangan bulat yang dipisahkan koma langsung di atas ReadOnlySpan&lt;char&gt;
    /// tanpa mengalokasikan string substring maupun array hasil Split (0 byte heap allocation).
    /// </summary>
    public static long SumCsvIntegersZeroAlloc(ReadOnlySpan<char> csv)
    {
        long sum = 0;
        int i = 0;
        while (i < csv.Length)
        {
            while (i < csv.Length && (csv[i] == ',' || csv[i] == ' ')) i++;
            if (i >= csv.Length) break;

            bool negative = false;
            if (csv[i] == '-')
            {
                negative = true;
                i++;
            }

            long val = 0;
            bool hasDigit = false;
            while (i < csv.Length && csv[i] >= '0' && csv[i] <= '9')
            {
                hasDigit = true;
                val = val * 10 + (csv[i] - '0');
                i++;
            }

            if (!hasDigit)
                throw new FormatException($"Token CSV tidak valid di indeks {i}.");

            sum += negative ? -val : val;
        }
        return sum;
    }

    public static double DotProductScalar(ReadOnlySpan<double> a, ReadOnlySpan<double> b)
    {
        if (a.Length != b.Length) throw new ArgumentException("Panjang vektor harus sama.");
        double sum = 0;
        for (int i = 0; i < a.Length; i++)
        {
            sum += a[i] * b[i];
        }
        return sum;
    }

    /// <summary>
    /// Dot product terakselerasi SIMD portabel via System.Numerics.Vector&lt;double&gt;.
    /// </summary>
    public static double DotProductSimd(ReadOnlySpan<double> a, ReadOnlySpan<double> b)
    {
        if (a.Length != b.Length) throw new ArgumentException("Panjang vektor harus sama.");
        int width = Vector<double>.Count;
        int i = 0;
        var acc = Vector<double>.Zero;

        for (; i <= a.Length - width; i += width)
        {
            var va = new Vector<double>(a.Slice(i, width));
            var vb = new Vector<double>(b.Slice(i, width));
            acc += va * vb;
        }

        double total = Vector.Sum(acc);
        for (; i < a.Length; i++)
        {
            total += a[i] * b[i];
        }
        return total;
    }

    /// <summary>
    /// Normalisasi vektor L2 menggunakan buffer sementara dari ArrayPool&lt;double&gt;.Shared.
    /// </summary>
    public static double[] NormalizeWithArrayPool(ReadOnlySpan<double> input)
    {
        if (input.IsEmpty) return [];
        double[] scratch = ArrayPool<double>.Shared.Rent(input.Length);
        try
        {
            double normSq = DotProductSimd(input, input);
            double invNorm = normSq > 0 ? 1.0 / Math.Sqrt(normSq) : 0.0;
            for (int i = 0; i < input.Length; i++)
            {
                scratch[i] = input[i] * invNorm;
            }
            return scratch.AsSpan(0, input.Length).ToArray();
        }
        finally
        {
            ArrayPool<double>.Shared.Return(scratch);
        }
    }
}
