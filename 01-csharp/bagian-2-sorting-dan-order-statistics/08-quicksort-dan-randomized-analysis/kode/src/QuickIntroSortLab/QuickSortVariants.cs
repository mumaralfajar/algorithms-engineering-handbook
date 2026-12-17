namespace QuickIntroSortLab;

public static class QuickSortVariants
{
    public static long QuickSortLomuto(Span<int> span, int seed = 8)
    {
        long comparisons = 0;
        if (span.Length <= 1) return 0;
        var rng = new Random(seed);
        LomutoSort(span, 0, span.Length - 1, rng, ref comparisons);
        return comparisons;
    }

    private static void LomutoSort(Span<int> a, int lo, int hi, Random rng, ref long cmp)
    {
        while (lo < hi)
        {
            int pIdx = rng.Next(lo, hi + 1);
            (a[pIdx], a[hi]) = (a[hi], a[pIdx]);
            int pivot = a[hi];
            int i = lo - 1;
            for (int j = lo; j < hi; j++)
            {
                cmp++;
                if (a[j] <= pivot)
                {
                    i++;
                    (a[i], a[j]) = (a[j], a[i]);
                }
            }
            int q = i + 1;
            (a[q], a[hi]) = (a[hi], a[q]);

            // Tail-call recursion pada partisi lebih kecil agar kedalaman stack O(log n)
            if (q - lo < hi - q)
            {
                LomutoSort(a, lo, q - 1, rng, ref cmp);
                lo = q + 1;
            }
            else
            {
                LomutoSort(a, q + 1, hi, rng, ref cmp);
                hi = q - 1;
            }
        }
    }

    public static long QuickSortHoare(Span<int> span, int seed = 8)
    {
        long comparisons = 0;
        if (span.Length <= 1) return 0;
        var rng = new Random(seed);
        HoareSort(span, 0, span.Length - 1, rng, ref comparisons);
        return comparisons;
    }

    private static void HoareSort(Span<int> a, int lo, int hi, Random rng, ref long cmp)
    {
        while (lo < hi)
        {
            int pivot = a[rng.Next(lo, hi + 1)];
            int i = lo - 1;
            int j = hi + 1;
            int split;
            while (true)
            {
                do { i++; cmp++; } while (a[i] < pivot);
                do { j--; cmp++; } while (a[j] > pivot);
                if (i >= j) { split = j; break; }
                (a[i], a[j]) = (a[j], a[i]);
            }

            if (split - lo < hi - split)
            {
                HoareSort(a, lo, split, rng, ref cmp);
                lo = split + 1;
            }
            else
            {
                HoareSort(a, split + 1, hi, rng, ref cmp);
                hi = split;
            }
        }
    }

    /// <summary>
    /// 3-Way Quicksort (Dutch National Flag): O(n) pada input penuh duplikat.
    /// </summary>
    public static long QuickSort3Way(Span<int> span, int seed = 8)
    {
        long comparisons = 0;
        if (span.Length <= 1) return 0;
        var rng = new Random(seed);
        Sort3Way(span, 0, span.Length - 1, rng, ref cmpOut(ref comparisons));
        return comparisons;

        static ref long cmpOut(ref long c) => ref c;
    }

    private static void Swap(Span<int> a, int x, int y)
    {
        (a[x], a[y]) = (a[y], a[x]);
    }

    private static void Sort3Way(Span<int> a, int lo, int hi, Random rng, ref long cmp)
    {
        if (lo >= hi) return;
        int pIdx = rng.Next(lo, hi + 1);
        Swap(a, lo, pIdx);
        int pivot = a[lo];

        int lt = lo, i = lo + 1, gt = hi;
        while (i <= gt)
        {
            cmp++;
            if (a[i] < pivot)
            {
                Swap(a, lt++, i++);
            }
            else if (a[i] > pivot)
            {
                Swap(a, i, gt--);
            }
            else
            {
                i++;
            }
        }

        Sort3Way(a, lo, lt - 1, rng, ref cmp);
        Sort3Way(a, gt + 1, hi, rng, ref cmp);
    }

    /// <summary>
    /// Introsort: Quicksort median-of-three + fallback Heapsort saat depthLimit == 0 + Insertion Sort cutoff.
    /// Menjamin O(n log n) worst-case dan O(log n) stack.
    /// </summary>
    public static void IntroSort(Span<int> span)
    {
        if (span.Length <= 1) return;
        int depthLimit = 2 * (int)Math.Log2(span.Length);
        IntroSortLoop(span, depthLimit);
    }

    private static void IntroSortLoop(Span<int> a, int depthLimit)
    {
        while (a.Length > 16)
        {
            if (depthLimit == 0)
            {
                HeapSortSpan(a);
                return;
            }
            depthLimit--;

            // Median-of-three pivot
            int mid = a.Length / 2;
            Sort3Indices(a, 0, mid, a.Length - 1);
            int pivot = a[mid];
            (a[mid], a[^2]) = (a[^2], a[mid]);

            int i = 0;
            int j = a.Length - 2;
            while (true)
            {
                while (a[++i] < pivot) { }
                while (a[--j] > pivot) { }
                if (i >= j) break;
                (a[i], a[j]) = (a[j], a[i]);
            }
            int p = i;
            Swap(a, p, a.Length - 2);

            Span<int> left = a[..p];
            Span<int> right = a[(p + 1)..];
            if (left.Length < right.Length)
            {
                IntroSortLoop(left, depthLimit);
                a = right;
            }
            else
            {
                IntroSortLoop(right, depthLimit);
                a = left;
            }
        }
        InsertionSortSpan(a);
    }

    private static void Sort3Indices(Span<int> a, int i, int j, int k)
    {
        if (a[i] > a[j]) (a[i], a[j]) = (a[j], a[i]);
        if (a[i] > a[k]) (a[i], a[k]) = (a[k], a[i]);
        if (a[j] > a[k]) (a[j], a[k]) = (a[k], a[j]);
    }

    private static void InsertionSortSpan(Span<int> a)
    {
        for (int j = 1; j < a.Length; j++)
        {
            int key = a[j];
            int i = j - 1;
            while (i >= 0 && a[i] > key) { a[i + 1] = a[i]; i--; }
            a[i + 1] = key;
        }
    }

    private static void HeapSortSpan(Span<int> a)
    {
        int n = a.Length;
        for (int i = n / 2 - 1; i >= 0; i--) SiftDown(a, i, n);
        for (int end = n - 1; end > 0; end--)
        {
            (a[0], a[end]) = (a[end], a[0]);
            SiftDown(a, 0, end);
        }
    }

    private static void SiftDown(Span<int> a, int i, int n)
    {
        while (true)
        {
            int largest = i;
            int l = 2 * i + 1;
            int r = l + 1;
            if (l < n && a[l] > a[largest]) largest = l;
            if (r < n && a[r] > a[largest]) largest = r;
            if (largest == i) break;
            (a[i], a[largest]) = (a[largest], a[i]);
            i = largest;
        }
    }
}
