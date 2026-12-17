namespace MergeTimSortLab;

public static class SortingAlgorithms
{
    private const int InsertionCutoff = 16;

    /// <summary>
    /// Insertion Sort stabil in-place: O(n^2) worst case, O(n) pada input hampir terurut.
    /// </summary>
    public static void InsertionSort<T>(Span<T> span, Comparison<T> cmp)
    {
        for (int j = 1; j < span.Length; j++)
        {
            T key = span[j];
            int i = j - 1;
            while (i >= 0 && cmp(span[i], key) > 0)
            {
                span[i + 1] = span[i];
                i--;
            }
            span[i + 1] = key;
        }
    }

    /// <summary>
    /// Merge Sort stabil dengan pre-allocated scratch buffer O(n) dan cutoff Insertion Sort.
    /// </summary>
    public static void MergeSort<T>(Span<T> span, Comparison<T> cmp)
    {
        if (span.Length <= 1) return;
        T[] scratch = new T[span.Length];
        MergeSortRange(span, scratch.AsSpan(), cmp);
    }

    private static void MergeSortRange<T>(Span<T> span, Span<T> scratch, Comparison<T> cmp)
    {
        if (span.Length <= InsertionCutoff)
        {
            InsertionSort(span, cmp);
            return;
        }

        int mid = span.Length / 2;
        MergeSortRange(span[..mid], scratch, cmp);
        MergeSortRange(span[mid..], scratch, cmp);

        // Fast-path jika sudah terurut
        if (cmp(span[mid - 1], span[mid]) <= 0) return;

        MergeRuns(span, mid, scratch, cmp);
    }

    private static void MergeRuns<T>(Span<T> span, int mid, Span<T> scratch, Comparison<T> cmp)
    {
        span[..mid].CopyTo(scratch);
        int i = 0;
        int j = mid;
        int k = 0;

        while (i < mid && j < span.Length)
        {
            // <= menjaga stabilitas: elemen kiri didahulukan jika setara
            if (cmp(scratch[i], span[j]) <= 0)
            {
                span[k++] = scratch[i++];
            }
            else
            {
                span[k++] = span[j++];
            }
        }

        if (i < mid)
        {
            scratch[i..mid].CopyTo(span[k..]);
        }
    }

    /// <summary>
    /// Mini-Timsort stabil: mendeteksi natural ascending/descending runs, memperpanjang hingga minRun,
    /// dan menggabungkan stack runs secara seimbang.
    /// </summary>
    public static void MiniTimSort<T>(Span<T> span, Comparison<T> cmp)
    {
        int n = span.Length;
        if (n < 2) return;
        if (n <= 32)
        {
            InsertionSort(span, cmp);
            return;
        }

        int minRun = ComputeMinRun(n);
        var runs = new List<(int Start, int Length)>();
        T[] scratch = new T[n];

        int lo = 0;
        while (lo < n)
        {
            int runLen = CountRunAndMakeAscending(span[lo..], cmp);
            if (runLen < minRun)
            {
                int force = Math.Min(minRun, n - lo);
                InsertionSort(span.Slice(lo, force), cmp);
                runLen = force;
            }
            runs.Add((lo, runLen));
            lo += runLen;

            // Jaga invariant stack Timsort: |A| > |B| + |C| dan |B| > |C|
            while (runs.Count >= 2)
            {
                int m = runs.Count;
                bool mergePrev = m >= 3 && runs[m - 3].Length <= runs[m - 2].Length + runs[m - 1].Length;
                if (mergePrev)
                {
                    int idx = runs[m - 3].Length < runs[m - 1].Length ? m - 3 : m - 2;
                    MergeAdjacentRuns(span, runs, idx, scratch, cmp);
                }
                else if (runs[m - 2].Length <= runs[m - 1].Length)
                {
                    MergeAdjacentRuns(span, runs, m - 2, scratch, cmp);
                }
                else
                {
                    break;
                }
            }
        }

        while (runs.Count > 1)
        {
            int idx = runs.Count >= 3 && runs[^3].Length < runs[^1].Length ? runs.Count - 3 : runs.Count - 2;
            MergeAdjacentRuns(span, runs, idx, scratch, cmp);
        }
    }

    private static int ComputeMinRun(int n)
    {
        int r = 0;
        while (n >= 32)
        {
            r |= n & 1;
            n >>= 1;
        }
        return n + r;
    }

    private static int CountRunAndMakeAscending<T>(Span<T> span, Comparison<T> cmp)
    {
        if (span.Length <= 1) return span.Length;
        int runHi = 1;
        if (cmp(span[runHi++], span[0]) < 0)
        {
            // Strictly descending run -> balik agar stabil
            while (runHi < span.Length && cmp(span[runHi], span[runHi - 1]) < 0) runHi++;
            span[..runHi].Reverse();
        }
        else
        {
            while (runHi < span.Length && cmp(span[runHi], span[runHi - 1]) >= 0) runHi++;
        }
        return runHi;
    }

    private static void MergeAdjacentRuns<T>(Span<T> span, List<(int Start, int Length)> runs, int idx, T[] scratch, Comparison<T> cmp)
    {
        var left = runs[idx];
        var right = runs[idx + 1];
        MergeRuns(span.Slice(left.Start, left.Length + right.Length), left.Length, scratch.AsSpan(), cmp);
        runs[idx] = (left.Start, left.Length + right.Length);
        runs.RemoveAt(idx + 1);
    }

    /// <summary>
    /// Menghitung jumlah inversi (i < j dan a[i] > a[j]) dalam O(n log n) via Merge Sort.
    /// </summary>
    public static long CountInversions(ReadOnlySpan<int> input)
    {
        if (input.Length <= 1) return 0;
        int[] arr = input.ToArray();
        int[] scratch = new int[arr.Length];
        return SortAndCount(arr.AsSpan(), scratch.AsSpan());
    }

    private static long SortAndCount(Span<int> arr, Span<int> scratch)
    {
        if (arr.Length <= 1) return 0;
        int mid = arr.Length / 2;
        long inv = SortAndCount(arr[..mid], scratch) + SortAndCount(arr[mid..], scratch);

        arr[..mid].CopyTo(scratch);
        int i = 0, j = mid, k = 0;
        while (i < mid && j < arr.Length)
        {
            if (scratch[i] <= arr[j])
            {
                arr[k++] = scratch[i++];
            }
            else
            {
                inv += mid - i;
                arr[k++] = arr[j++];
            }
        }
        if (i < mid) scratch[i..mid].CopyTo(arr[k..]);
        return inv;
    }
}
