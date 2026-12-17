using System.Text;

namespace MiniStorage;

/// <summary>
/// Bloom Filter 64-bit deterministik (FNV-1a + SplitMix64) per SstPageBlock
/// untuk memotong disk/block lookup pada negative key lookup.
/// </summary>
public sealed class SstBloomFilter
{
    private readonly ulong[] _bits;

    public int BitCount { get; }
    public int HashCount { get; }

    public SstBloomFilter(int expectedItems, double falsePositiveRate = 0.01)
    {
        int n = Math.Max(1, expectedItems);
        double ln2 = Math.Log(2.0);
        int m = Math.Max(64, (int)Math.Ceiling(-n * Math.Log(falsePositiveRate) / (ln2 * ln2)));
        BitCount = m;
        HashCount = Math.Max(1, (int)Math.Round((double)m / n * ln2));
        _bits = new ulong[(m + 63) / 64];
    }

    public void Add(string key)
    {
        var (h1, h2) = HashPair(key);
        for (int i = 0; i < HashCount; i++)
        {
            int bit = (int)((h1 + (ulong)i * h2) % (ulong)BitCount);
            _bits[bit >> 6] |= 1UL << (bit & 63);
        }
    }

    public bool MightContain(string key)
    {
        var (h1, h2) = HashPair(key);
        for (int i = 0; i < HashCount; i++)
        {
            int bit = (int)((h1 + (ulong)i * h2) % (ulong)BitCount);
            if ((_bits[bit >> 6] & (1UL << (bit & 63))) == 0)
                return false;
        }
        return true;
    }

    private static (ulong H1, ulong H2) HashPair(string key)
    {
        byte[] bytes = Encoding.UTF8.GetBytes(key);
        ulong h1 = 14695981039346656037UL;
        foreach (byte b in bytes)
        {
            h1 ^= b;
            h1 *= 1099511628211UL;
        }
        ulong x = h1 ^ 0x9E3779B97F4A7C15UL;
        x += 0x9E3779B97F4A7C15UL;
        x = (x ^ (x >> 30)) * 0xBF58476D1CE4E5B9UL;
        x = (x ^ (x >> 27)) * 0x94D049BB133111EBUL;
        ulong h2 = (x ^ (x >> 31)) | 1UL;
        return (h1, h2);
    }
}
