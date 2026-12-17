namespace HashTableLab;

/// <summary>
/// Keluarga Universal Hash Carter-Wegman: h_{a,b}(k) = ((a * k + b) mod p) mod m
/// dengan p = 2^61 - 1 (prima Mersenne) memakai UInt128 agar bebas overflow.
/// </summary>
public sealed class UniversalHasher
{
    private const ulong Mersenne61 = (1UL << 61) - 1;
    private readonly ulong _a;
    private readonly ulong _b;

    public UniversalHasher(int seed = 205)
    {
        var rng = new Random(seed);
        _a = ((ulong)(uint)rng.Next(1, int.MaxValue) << 30) | (uint)rng.Next(1, int.MaxValue);
        _a = (_a % (Mersenne61 - 1)) + 1;
        _b = (((ulong)(uint)rng.Next() << 30) | (uint)rng.Next()) % Mersenne61;
    }

    public int HashInt(int key, int bucketCount)
    {
        ulong k = unchecked((uint)key);
        UInt128 raw = (UInt128)_a * k + _b;
        ulong modP = (ulong)(raw % Mersenne61);
        return (int)(modP % (ulong)bucketCount);
    }
}
