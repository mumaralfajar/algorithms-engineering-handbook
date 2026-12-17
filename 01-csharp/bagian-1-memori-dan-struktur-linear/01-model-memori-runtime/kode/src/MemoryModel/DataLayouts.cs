using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;

namespace MemoryModel;

/// <summary>
/// Value type kontigu: 3 x 8 byte = 24 byte tanpa object header per elemen di dalam array.
/// </summary>
[StructLayout(LayoutKind.Sequential)]
public readonly record struct Point3D(double X, double Y, double Z);

/// <summary>
/// Reference type: setiap instance di heap membawa object header + method table pointer (16 byte di 64-bit)
/// ditambah 8 byte pointer referensi di dalam array.
/// </summary>
public sealed class Point3DClass(double x, double y, double z)
{
    public double X { get; } = x;
    public double Y { get; } = y;
    public double Z { get; } = z;
}

public static class DataLayouts
{
    public static int SizeOfPointStruct() => Unsafe.SizeOf<Point3D>();

    /// <summary>
    /// Menjumlahkan koordinat Z dari array struct kontigu menggunakan MemoryMarshal tanpa menyalin data.
    /// </summary>
    public static double SumZContiguous(ReadOnlySpan<Point3D> points)
    {
        ReadOnlySpan<double> raw = MemoryMarshal.Cast<Point3D, double>(points);
        double sum = 0;
        for (int i = 2; i < raw.Length; i += 3)
        {
            sum += raw[i];
        }
        return sum;
    }

    public static double SumZClassArray(ReadOnlySpan<Point3DClass> points)
    {
        double sum = 0;
        for (int i = 0; i < points.Length; i++)
        {
            sum += points[i].Z;
        }
        return sum;
    }

    /// <summary>
    /// Mem-parsing daftar bilangan bulat dipisah koma tanpa alokasi string sementara.
    /// </summary>
    public static long ParseAndSumCsvZeroAlloc(ReadOnlySpan<char> line)
    {
        long total = 0;
        foreach (Range range in line.Split(','))
        {
            ReadOnlySpan<char> token = line[range].Trim();
            if (!token.IsEmpty)
            {
                total += long.Parse(token);
            }
        }
        return total;
    }
}
