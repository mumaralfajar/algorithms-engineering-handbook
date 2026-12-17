namespace StringMatchingLab;

public static class StringMatcher
{
    public static int[] ComputePrefixFunction(ReadOnlySpan<char> pattern)
    {
        int m = pattern.Length;
        var pi = new int[m];
        for (int i = 1; i < m; i++)
        {
            int j = pi[i - 1];
            while (j > 0 && pattern[i] != pattern[j])
            {
                j = pi[j - 1];
            }
            if (pattern[i] == pattern[j])
            {
                j++;
            }
            pi[i] = j;
        }
        return pi;
    }

    public static List<int> KmpSearch(ReadOnlySpan<char> text, ReadOnlySpan<char> pattern)
    {
        var matches = new List<int>();
        int m = pattern.Length;
        int n = text.Length;
        if (m == 0 || m > n) return matches;

        int[] pi = ComputePrefixFunction(pattern);
        int j = 0;
        for (int i = 0; i < n; i++)
        {
            while (j > 0 && text[i] != pattern[j])
            {
                j = pi[j - 1];
            }
            if (text[i] == pattern[j])
            {
                j++;
            }
            if (j == m)
            {
                matches.Add(i - m + 1);
                j = pi[j - 1];
            }
        }
        return matches;
    }

    public static int[] ComputeZArray(ReadOnlySpan<int> sequence)
    {
        int n = sequence.Length;
        var z = new int[n];
        int l = 0, r = 0;
        for (int i = 1; i < n; i++)
        {
            if (i <= r)
            {
                z[i] = Math.Min(r - i + 1, z[i - l]);
            }
            while (i + z[i] < n && sequence[z[i]] == sequence[i + z[i]])
            {
                z[i]++;
            }
            if (i + z[i] - 1 > r)
            {
                l = i;
                r = i + z[i] - 1;
            }
        }
        return z;
    }

    public static List<int> ZAlgorithmSearch(ReadOnlySpan<char> text, ReadOnlySpan<char> pattern)
    {
        var matches = new List<int>();
        int m = pattern.Length;
        int n = text.Length;
        if (m == 0 || m > n) return matches;

        // Gabungkan ke int[] dengan sentinel -1 agar aman untuk segala karakter UTF-16
        var combined = new int[m + 1 + n];
        for (int i = 0; i < m; i++) combined[i] = pattern[i];
        combined[m] = -1;
        for (int i = 0; i < n; i++) combined[m + 1 + i] = text[i];

        int[] z = ComputeZArray(combined);
        for (int i = m + 1; i < combined.Length; i++)
        {
            if (z[i] == m)
            {
                matches.Add(i - m - 1);
            }
        }
        return matches;
    }

    public static List<int> RabinKarpSearch(ReadOnlySpan<char> text, ReadOnlySpan<char> pattern)
    {
        const long Mod = 1_000_000_007L;
        const long Base = 911_382_323L;

        var matches = new List<int>();
        int m = pattern.Length;
        int n = text.Length;
        if (m == 0 || m > n) return matches;

        long patHash = 0;
        long winHash = 0;
        long highPow = 1;

        for (int i = 0; i < m - 1; i++)
        {
            highPow = (highPow * Base) % Mod;
        }
        for (int i = 0; i < m; i++)
        {
            patHash = (patHash * Base + pattern[i] + 1) % Mod;
            winHash = (winHash * Base + text[i] + 1) % Mod;
        }

        for (int i = 0; i <= n - m; i++)
        {
            if (winHash == patHash && text.Slice(i, m).SequenceEqual(pattern))
            {
                matches.Add(i);
            }
            if (i < n - m)
            {
                long removed = ((text[i] + 1L) * highPow) % Mod;
                winHash = (winHash - removed + Mod) % Mod;
                winHash = (winHash * Base + text[i + m] + 1) % Mod;
            }
        }
        return matches;
    }
}
