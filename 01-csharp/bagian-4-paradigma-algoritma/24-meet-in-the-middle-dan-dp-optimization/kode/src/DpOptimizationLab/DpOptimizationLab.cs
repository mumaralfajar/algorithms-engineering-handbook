namespace DpOptimizationLab;

public static class DpOptimizations
{
    /// <summary>
    /// Meet-in-the-Middle: memangkas Subset Sum maksimum <= limit dari O(2^n) menjadi O(n 2^(n/2)).
    /// </summary>
    public static long MeetInTheMiddleMaxSubsetSum(ReadOnlySpan<long> nums, long limit)
    {
        int mid = nums.Length / 2;
        var leftSums = BuildSortedSubsetSums(nums[..mid]);
        var rightSums = BuildSortedSubsetSums(nums[mid..]);

        long best = 0;
        int rIdx = rightSums.Length - 1;
        foreach (long ls in leftSums)
        {
            if (ls > limit) break;
            while (rIdx >= 0 && ls + rightSums[rIdx] > limit) rIdx--;
            if (rIdx >= 0) best = Math.Max(best, ls + rightSums[rIdx]);
        }
        return best;
    }

    private static long[] BuildSortedSubsetSums(ReadOnlySpan<long> part)
    {
        int count = 1 << part.Length;
        var sums = new long[count];
        for (int i = 0; i < part.Length; i++)
        {
            int stride = 1 << i;
            long val = part[i];
            for (int m = 0; m < stride; m++)
            {
                sums[m + stride] = sums[m] + val;
            }
        }
        Array.Sort(sums);
        return sums;
    }

    /// <summary>
    /// Convex Hull Trick monoton untuk kueri minimum y = m*x + b
    /// dengan gradien m disisipkan secara menurun ketat dan x query menaik.
    /// Memakai Int128 agar uji determinan bebas overflow 64-bit.
    /// </summary>
    public sealed class MonotonicConvexHullTrick
    {
        private readonly List<(long M, long B)> _lines = [];
        private int _ptr;

        public void AddLine(long m, long b)
        {
            var next = (M: m, B: b);
            while (_lines.Count >= 2 && IsRedundant(_lines[^2], _lines[^1], next))
            {
                _lines.RemoveAt(_lines.Count - 1);
            }
            _lines.Add(next);
            if (_ptr >= _lines.Count) _ptr = Math.Max(0, _lines.Count - 1);
        }

        public long QueryMin(long x)
        {
            if (_lines.Count == 0) throw new InvalidOperationException("Hull kosong");
            while (_ptr + 1 < _lines.Count && Eval(_lines[_ptr + 1], x) <= Eval(_lines[_ptr], x))
            {
                _ptr++;
            }
            return Eval(_lines[_ptr], x);
        }

        private static long Eval((long M, long B) line, long x) => line.M * x + line.B;

        private static bool IsRedundant((long M, long B) l1, (long M, long B) l2, (long M, long B) l3)
        {
            // l2 redundant jika perpotongan(l1, l3) <= perpotongan(l1, l2) untuk m1 > m2 > m3
            Int128 lhs = (Int128)(l3.B - l1.B) * (l1.M - l2.M);
            Int128 rhs = (Int128)(l2.B - l1.B) * (l1.M - l3.M);
            return lhs <= rhs;
        }
    }

    /// <summary>
    /// Divide-and-Conquer DP Optimization O(k * n * log n):
    /// mempartisi array non-negatif menjadi k blok untuk meminimalkan jumlah kuadrat jumlah blok.
    /// </summary>
    public static long PartitionArrayMinSquaredSum(ReadOnlySpan<long> nums, int k)
    {
        int n = nums.Length;
        if (k < 1 || k > n) throw new ArgumentOutOfRangeException(nameof(k));

        var prefix = new long[n + 1];
        for (int i = 0; i < n; i++) prefix[i + 1] = prefix[i] + nums[i];

        long Cost(int l, int r)
        {
            long s = prefix[r] - prefix[l];
            return s * s;
        }

        var prev = new long[n + 1];
        var curr = new long[n + 1];
        for (int i = 1; i <= n; i++) prev[i] = Cost(0, i);

        void Solve(int layerLo, int layerHi, int optLo, int optHi)
        {
            if (layerLo > layerHi) return;
            int mid = layerLo + ((layerHi - layerLo) >>> 1);
            long bestVal = long.MaxValue;
            int bestOpt = optLo;
            int maxSplit = Math.Min(mid - 1, optHi);

            for (int p = optLo; p <= maxSplit; p++)
            {
                long cand = prev[p] + Cost(p, mid);
                if (cand < bestVal)
                {
                    bestVal = cand;
                    bestOpt = p;
                }
            }
            curr[mid] = bestVal;
            Solve(layerLo, mid - 1, optLo, bestOpt);
            Solve(mid + 1, layerHi, bestOpt, optHi);
        }

        for (int layer = 2; layer <= k; layer++)
        {
            Array.Fill(curr, long.MaxValue);
            Solve(layer, n, layer - 1, n - 1);
            (prev, curr) = (curr, prev);
        }
        return prev[n];
    }
}
