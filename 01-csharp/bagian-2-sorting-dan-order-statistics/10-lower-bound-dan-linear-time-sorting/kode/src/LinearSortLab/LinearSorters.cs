namespace LinearSortLab;

public readonly record struct KeyedRecord(int Key, int OriginalIndex);

public static class LinearSorters
{
    /// <summary>
    /// Counting Sort stabil untuk kunci [0..maxKey] dalam O(n + k) waktu & ruang.
    /// </summary>
    public static KeyedRecord[] CountingSortStable(ReadOnlySpan<KeyedRecord> input, int maxKey)
    {
        if (input.Length == 0) return [];
        int[] counts = new int[maxKey + 1];
        for (int i = 0; i < input.Length; i++) counts[input[i].Key]++;
        for (int k = 1; k <= maxKey; k++) counts[k] += counts[k - 1];

        var output = new KeyedRecord[input.Length];
        // Iterasi mundur wajib agar urutan elemen ber-kunci sama tetap stabil
        for (int i = input.Length - 1; i >= 0; i--)
        {
            int key = input[i].Key;
            output[--counts[key]] = input[i];
        }
        return output;
    }

    /// <summary>
    /// LSD Radix Sort basis 256 (4 pass) untuk uint dalam O(4n) = O(n) deterministik.
    /// </summary>
    public static void RadixSortUInt32(Span<uint> span)
    {
        if (span.Length <= 1) return;
        uint[] scratch = new uint[span.Length];
        Span<int> counts = stackalloc int[256];

        for (int shift = 0; shift < 32; shift += 8)
        {
            counts.Clear();
            for (int i = 0; i < span.Length; i++)
            {
                counts[(int)((span[i] >> shift) & 0xFF)]++;
            }

            int sum = 0;
            for (int b = 0; b < 256; b++)
            {
                int c = counts[b];
                counts[b] = sum;
                sum += c;
            }

            for (int i = 0; i < span.Length; i++)
            {
                int bucket = (int)((span[i] >> shift) & 0xFF);
                scratch[counts[bucket]++] = span[i];
            }
            scratch.CopyTo(span);
        }
    }

    /// <summary>
    /// LSD Radix Sort untuk signed int32 memakai flip sign bit (XOR 0x80000000) sehingga negatif < 0 < positif.
    /// </summary>
    public static void RadixSortInt32(Span<int> span)
    {
        if (span.Length <= 1) return;
        uint[] mapped = new uint[span.Length];
        for (int i = 0; i < span.Length; i++)
        {
            mapped[i] = unchecked((uint)span[i]) ^ 0x8000_0000u;
        }
        RadixSortUInt32(mapped);
        for (int i = 0; i < span.Length; i++)
        {
            span[i] = unchecked((int)(mapped[i] ^ 0x8000_0000u));
        }
    }

    /// <summary>
    /// Bucket Sort untuk bilangan seragam pada [0, 1) dalam ekspektasi O(n).
    /// </summary>
    public static void BucketSortUnitInterval(Span<double> span)
    {
        int n = span.Length;
        if (n <= 1) return;
        var buckets = new List<double>[n];
        for (int i = 0; i < n; i++) buckets[i] = [];

        for (int i = 0; i < n; i++)
        {
            int idx = Math.Clamp((int)(span[i] * n), 0, n - 1);
            buckets[idx].Add(span[i]);
        }

        int pos = 0;
        for (int b = 0; b < n; b++)
        {
            var list = buckets[b];
            if (list.Count > 1) list.Sort();
            for (int j = 0; j < list.Count; j++) span[pos++] = list[j];
        }
    }
}
