namespace MemoryModel;

public static class Exercises
{
    /// <summary>
    /// Latihan 1: Membalik elemen Span secara in-place dalam O(n) waktu dan O(1) ruang.
    /// Loop invariant: elemen di [0..left-1] dan [right+1..n-1] sudah berada pada posisi final.
    /// </summary>
    public static void ReverseInPlace<T>(Span<T> span)
    {
        int left = 0;
        int right = span.Length - 1;
        while (left < right)
        {
            (span[left], span[right]) = (span[right], span[left]);
            left++;
            right--;
        }
    }

    /// <summary>
    /// Latihan 2: Menghitung jumlah token non-kosong pada delimiter tertentu tanpa alokasi heap.
    /// </summary>
    public static int CountTokensZeroAlloc(ReadOnlySpan<char> input, char delimiter)
    {
        if (input.IsEmpty) return 0;
        int count = 0;
        foreach (Range range in input.Split(delimiter))
        {
            if (!input[range].Trim().IsEmpty)
            {
                count++;
            }
        }
        return count;
    }
}
