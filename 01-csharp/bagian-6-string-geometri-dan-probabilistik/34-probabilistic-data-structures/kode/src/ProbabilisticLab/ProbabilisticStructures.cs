using System.Numerics;
using System.Text;

namespace ProbabilisticLab;

internal static class DeterministicHash64
{
    public static (ulong H1, ulong H2) HashPair(string key)
    {
        byte[] bytes = Encoding.UTF8.GetBytes(key);
        ulong h1 = 14695981039346656037UL; // FNV-1a 64-bit
        foreach (byte b in bytes)
        {
            h1 ^= b;
            h1 *= 1099511628211UL;
        }
        ulong h2 = SplitMix64(h1 ^ 0x9E3779B97F4A7C15UL);
        return (h1, h2 | 1UL);
    }

    public static ulong SplitMix64(ulong x)
    {
        x += 0x9E3779B97F4A7C15UL;
        x = (x ^ (x >> 30)) * 0xBF58476D1CE4E5B9UL;
        x = (x ^ (x >> 27)) * 0x94D049BB133111EBUL;
        return x ^ (x >> 31);
    }
}

public sealed class BloomFilter
{
    private readonly ulong[] _bits;

    public int BitCount { get; }
    public int HashCount { get; }

    public BloomFilter(int expectedItems, double targetFalsePositiveRate)
    {
        if (expectedItems <= 0) throw new ArgumentOutOfRangeException(nameof(expectedItems));
        if (targetFalsePositiveRate <= 0.0 || targetFalsePositiveRate >= 1.0)
            throw new ArgumentOutOfRangeException(nameof(targetFalsePositiveRate));

        double ln2 = Math.Log(2.0);
        int m = (int)Math.Ceiling(-expectedItems * Math.Log(targetFalsePositiveRate) / (ln2 * ln2));
        m = Math.Max(64, m);
        int k = Math.Max(1, (int)Math.Round((double)m / expectedItems * ln2));

        BitCount = m;
        HashCount = k;
        _bits = new ulong[(m + 63) / 64];
    }

    public void Add(string item)
    {
        var (h1, h2) = DeterministicHash64.HashPair(item);
        for (int i = 0; i < HashCount; i++)
        {
            ulong combined = h1 + (ulong)i * h2;
            int bitIdx = (int)(combined % (ulong)BitCount);
            _bits[bitIdx >> 6] |= 1UL << (bitIdx & 63);
        }
    }

    public bool MightContain(string item)
    {
        var (h1, h2) = DeterministicHash64.HashPair(item);
        for (int i = 0; i < HashCount; i++)
        {
            ulong combined = h1 + (ulong)i * h2;
            int bitIdx = (int)(combined % (ulong)BitCount);
            if ((_bits[bitIdx >> 6] & (1UL << (bitIdx & 63))) == 0)
                return false;
        }
        return true;
    }
}

public sealed class CountMinSketch
{
    private readonly long[] _table;

    public int Width { get; }
    public int Depth { get; }

    public CountMinSketch(double epsilon, double delta)
    {
        if (epsilon <= 0.0 || epsilon >= 1.0) throw new ArgumentOutOfRangeException(nameof(epsilon));
        if (delta <= 0.0 || delta >= 1.0) throw new ArgumentOutOfRangeException(nameof(delta));

        Width = (int)Math.Ceiling(Math.E / epsilon);
        Depth = (int)Math.Ceiling(Math.Log(1.0 / delta));
        _table = new long[Width * Depth];
    }

    public void Add(string key, long count = 1)
    {
        if (count < 0) throw new ArgumentOutOfRangeException(nameof(count));
        var (h1, h2) = DeterministicHash64.HashPair(key);
        for (int row = 0; row < Depth; row++)
        {
            ulong h = DeterministicHash64.SplitMix64(h1 + (ulong)row * h2);
            int col = (int)(h % (ulong)Width);
            _table[row * Width + col] += count;
        }
    }

    public long Estimate(string key)
    {
        var (h1, h2) = DeterministicHash64.HashPair(key);
        long min = long.MaxValue;
        for (int row = 0; row < Depth; row++)
        {
            ulong h = DeterministicHash64.SplitMix64(h1 + (ulong)row * h2);
            int col = (int)(h % (ulong)Width);
            long val = _table[row * Width + col];
            if (val < min) min = val;
        }
        return min;
    }
}

public sealed class HyperLogLog
{
    private readonly int _p;
    private readonly int _m;
    private readonly byte[] _registers;

    public HyperLogLog(int precision = 12)
    {
        if (precision < 4 || precision > 16)
            throw new ArgumentOutOfRangeException(nameof(precision));
        _p = precision;
        _m = 1 << precision;
        _registers = new byte[_m];
    }

    public void Add(string item)
    {
        var (h1, _) = DeterministicHash64.HashPair(item);
        ulong hash = DeterministicHash64.SplitMix64(h1);
        int idx = (int)(hash >> (64 - _p));
        ulong w = hash << _p;
        int leadingZeros = w == 0 ? (64 - _p) : BitOperations.LeadingZeroCount(w);
        byte rank = (byte)(leadingZeros + 1);
        if (rank > _registers[idx]) _registers[idx] = rank;
    }

    public double EstimateCardinality()
    {
        double alpha = _m switch
        {
            16 => 0.673,
            32 => 0.697,
            64 => 0.709,
            _ => 0.7213 / (1.0 + 1.079 / _m)
        };

        double sum = 0.0;
        int zeros = 0;
        for (int i = 0; i < _m; i++)
        {
            byte r = _registers[i];
            if (r == 0) zeros++;
            sum += Math.Pow(2.0, -r);
        }

        double raw = alpha * _m * _m / sum;
        if (raw <= 2.5 * _m && zeros > 0)
        {
            return _m * Math.Log((double)_m / zeros); // LinearCounting
        }
        return raw;
    }
}
