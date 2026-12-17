using System.Numerics;

namespace RandomizedOnlineLab;

public static class RandomizedOnlineAlgorithms
{
    private static readonly ulong[] DeterministicBases64 =
        [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37];

    private static ulong MulMod(ulong a, ulong b, ulong mod) =>
        (ulong)((UInt128)a * b % mod);

    private static ulong PowMod(ulong baseVal, ulong exp, ulong mod)
    {
        ulong result = 1;
        ulong cur = baseVal % mod;
        while (exp > 0)
        {
            if ((exp & 1UL) != 0) result = MulMod(result, cur, mod);
            cur = MulMod(cur, cur, mod);
            exp >>= 1;
        }
        return result;
    }

    /// <summary>
    /// Miller-Rabin dengan 12 basis prima deterministik untuk seluruh ulong 64-bit.
    /// </summary>
    public static bool IsProbablePrimeMillerRabin(ulong n)
    {
        if (n < 2) return false;
        foreach (ulong p in DeterministicBases64)
        {
            if (n == p) return true;
            if (n % p == 0) return false;
        }

        ulong d = n - 1;
        int s = BitOperations.TrailingZeroCount(d);
        d >>= s;

        foreach (ulong a in DeterministicBases64)
        {
            if (a >= n) break;
            ulong x = PowMod(a, d, n);
            if (x == 1 || x == n - 1) continue;

            bool witnessComposite = true;
            for (int r = 1; r < s; r++)
            {
                x = MulMod(x, x, n);
                if (x == n - 1)
                {
                    witnessComposite = false;
                    break;
                }
            }
            if (witnessComposite) return false;
        }
        return true;
    }

    /// <summary>
    /// Strategi online Ski Rental 2-competitive: sewa selama buyCost - 1 hari,
    /// lalu beli pada hari ke-buyCost jika masih bermain.
    /// </summary>
    public static int SkiRentalOnlineCost(int buyCost, int actualDays)
    {
        if (buyCost <= 0 || actualDays <= 0)
            throw new ArgumentOutOfRangeException(nameof(buyCost));
        if (actualDays < buyCost) return actualDays;
        return (buyCost - 1) + buyCost;
    }

    public static int LruPagingMisses(int cacheSize, IReadOnlyList<int> requests)
    {
        if (cacheSize <= 0) throw new ArgumentOutOfRangeException(nameof(cacheSize));
        var order = new LinkedList<int>();
        var map = new Dictionary<int, LinkedListNode<int>>(cacheSize);
        int misses = 0;

        foreach (int page in requests)
        {
            if (map.TryGetValue(page, out var node))
            {
                order.Remove(node);
                order.AddFirst(node);
            }
            else
            {
                misses++;
                if (map.Count == cacheSize)
                {
                    int evicted = order.Last!.Value;
                    order.RemoveLast();
                    map.Remove(evicted);
                }
                var newNode = new LinkedListNode<int>(page);
                order.AddFirst(newNode);
                map[page] = newNode;
            }
        }
        return misses;
    }

    /// <summary>
    /// Belady's Farthest-in-Future (offline optimal paging sebagai pembanding online LRU).
    /// </summary>
    public static int BeladyOptimalMisses(int cacheSize, IReadOnlyList<int> requests)
    {
        if (cacheSize <= 0) throw new ArgumentOutOfRangeException(nameof(cacheSize));
        var cache = new HashSet<int>(cacheSize);
        int misses = 0;

        for (int i = 0; i < requests.Count; i++)
        {
            int page = requests[i];
            if (cache.Contains(page)) continue;

            misses++;
            if (cache.Count == cacheSize)
            {
                int victim = -1;
                int farthest = -1;
                foreach (int cached in cache)
                {
                    int nextUse = int.MaxValue;
                    for (int j = i + 1; j < requests.Count; j++)
                    {
                        if (requests[j] == cached)
                        {
                            nextUse = j;
                            break;
                        }
                    }
                    if (nextUse > farthest)
                    {
                        farthest = nextUse;
                        victim = cached;
                    }
                }
                cache.Remove(victim);
            }
            cache.Add(page);
        }
        return misses;
    }
}
