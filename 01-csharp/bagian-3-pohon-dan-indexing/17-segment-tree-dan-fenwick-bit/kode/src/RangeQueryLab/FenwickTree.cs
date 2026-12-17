namespace RangeQueryLab;

/// <summary>
/// Fenwick Tree (Binary Indexed Tree) dengan operasi bit i & -i
/// untuk PointAdd, PrefixSum, RangeSum, dan LowerBoundPrefix dalam O(log n).
/// </summary>
public sealed class FenwickTree
{
    private readonly long[] _bit;
    public int Length { get; }

    public FenwickTree(int length)
    {
        if (length < 1)
            throw new ArgumentOutOfRangeException(nameof(length));
        Length = length;
        _bit = new long[length + 1];
    }

    public FenwickTree(ReadOnlySpan<long> initial) : this(initial.Length)
    {
        for (int i = 0; i < initial.Length; i++)
        {
            _bit[i + 1] += initial[i];
            int parent = (i + 1) + ((i + 1) & -(i + 1));
            if (parent <= Length)
            {
                _bit[parent] += _bit[i + 1];
            }
        }
    }

    public void Add(int zeroBasedIndex, long delta)
    {
        if (zeroBasedIndex < 0 || zeroBasedIndex >= Length)
            throw new ArgumentOutOfRangeException(nameof(zeroBasedIndex));
        for (int i = zeroBasedIndex + 1; i <= Length; i += i & -i)
        {
            _bit[i] += delta;
        }
    }

    public long PrefixSum(int zeroBasedInclusiveEnd)
    {
        if (zeroBasedInclusiveEnd < 0 || zeroBasedInclusiveEnd >= Length)
            throw new ArgumentOutOfRangeException(nameof(zeroBasedInclusiveEnd));
        long sum = 0;
        for (int i = zeroBasedInclusiveEnd + 1; i > 0; i -= i & -i)
        {
            sum += _bit[i];
        }
        return sum;
    }

    public long RangeSum(int left, int right)
    {
        if (left < 0 || right >= Length || left > right)
            throw new ArgumentOutOfRangeException(nameof(left));
        return PrefixSum(right) - (left == 0 ? 0 : PrefixSum(left - 1));
    }

    /// <summary>
    /// Binary lifting pada BIT (hanya valid jika seluruh elemen >= 0):
    /// mengembalikan indeks 0-based terkecil dengan PrefixSum(idx) >= target, atau Length jika tidak tercapai.
    /// </summary>
    public int LowerBoundPrefix(long target)
    {
        if (target <= 0) return 0;
        int idx = 0;
        long acc = 0;
        int maxBit = 1;
        while ((maxBit << 1) <= Length) maxBit <<= 1;

        for (int step = maxBit; step > 0; step >>= 1)
        {
            int next = idx + step;
            if (next <= Length && acc + _bit[next] < target)
            {
                acc += _bit[next];
                idx = next;
            }
        }
        return idx;
    }
}
