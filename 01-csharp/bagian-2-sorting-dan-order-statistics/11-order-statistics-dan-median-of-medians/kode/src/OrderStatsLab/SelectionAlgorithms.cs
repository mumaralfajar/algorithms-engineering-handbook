namespace OrderStatsLab;

public static class SelectionAlgorithms
{
    /// <summary>
    /// Randomized Quickselect: mencari elemen indeks terurut ke-k (0-based) dalam ekspektasi O(n).
    /// </summary>
    public static int QuickSelect(Span<int> span, int k, int seed = 11)
    {
        if ((uint)k >= (uint)span.Length) throw new ArgumentOutOfRangeException(nameof(k));
        var rng = new Random(seed);
        int lo = 0, hi = span.Length - 1;

        while (lo <= hi)
        {
            if (lo == hi) return span[lo];
            int pIdx = rng.Next(lo, hi + 1);
            int q = Partition3WayOrSingle(span, lo, hi, pIdx, out int eqEnd);
            if (k < q) hi = q - 1;
            else if (k > eqEnd) lo = eqEnd + 1;
            else return span[k];
        }
        return span[k];
    }

    /// <summary>
    /// BFPRT (Blum-Floyd-Pratt-Rivest-Tarjan) Median-of-Medians:
    /// menjamin O(n) deterministik bahkan pada input adversial.
    /// </summary>
    public static int MedianOfMediansSelect(Span<int> span, int k)
    {
        if ((uint)k >= (uint)span.Length) throw new ArgumentOutOfRangeException(nameof(k));
        return SelectBfprt(span, 0, span.Length - 1, k);
    }

    private static int SelectBfprt(Span<int> a, int lo, int hi, int k)
    {
        while (true)
        {
            int len = hi - lo + 1;
            if (len <= 5)
            {
                InsertionSort(a.Slice(lo, len));
                return a[k];
            }

            int numMedians = 0;
            for (int start = lo; start <= hi; start += 5)
            {
                int groupLen = Math.Min(5, hi - start + 1);
                InsertionSort(a.Slice(start, groupLen));
                int medianIdx = start + groupLen / 2;
                Swap(a, lo + numMedians, medianIdx);
                numMedians++;
            }

            // Pilih median dari numMedians secara rekursif sebagai pivot deterministik
            int momTarget = lo + numMedians / 2;
            int pivotVal = SelectBfprt(a, lo, lo + numMedians - 1, momTarget);

            // Temukan satu posisi pivotVal untuk dipartisi 3-way (aman terhadap duplikat)
            int pivotPos = lo;
            for (int i = lo; i <= hi; i++)
            {
                if (a[i] == pivotVal) { pivotPos = i; break; }
            }

            int lt = Partition3WayOrSingle(a, lo, hi, pivotPos, out int gt);
            if (k < lt) hi = lt - 1;
            else if (k > gt) lo = gt + 1;
            else return a[k];
        }
    }

    private static int Partition3WayOrSingle(Span<int> a, int lo, int hi, int pivotIndex, out int gt)
    {
        Swap(a, lo, pivotIndex);
        int pivot = a[lo];
        int lt = lo, i = lo + 1;
        gt = hi;
        while (i <= gt)
        {
            if (a[i] < pivot) Swap(a, lt++, i++);
            else if (a[i] > pivot) Swap(a, i, gt--);
            else i++;
        }
        return lt;
    }

    private static void InsertionSort(Span<int> a)
    {
        for (int j = 1; j < a.Length; j++)
        {
            int key = a[j];
            int i = j - 1;
            while (i >= 0 && a[i] > key) { a[i + 1] = a[i]; i--; }
            a[i + 1] = key;
        }
    }

    private static void Swap(Span<int> a, int i, int j) => (a[i], a[j]) = (a[j], a[i]);
}
