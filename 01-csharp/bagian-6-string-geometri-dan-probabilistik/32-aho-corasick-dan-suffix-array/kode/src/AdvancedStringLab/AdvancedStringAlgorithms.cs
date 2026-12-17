namespace AdvancedStringLab;

public readonly record struct PatternMatch(int StartIndex, int PatternIndex);

/// <summary>
/// Aho-Corasick Automaton untuk pencocokan multi-pola serentak dalam O(N + totalPanjangPola + K).
/// </summary>
public sealed class AhoCorasickAutomaton
{
    private sealed class Node
    {
        public readonly Dictionary<char, int> Next = [];
        public int Fail;
        public int OutputLink;
        public readonly List<int> PatternIds = [];
    }

    private readonly List<Node> _nodes = [new Node()];
    private readonly int[] _patternLengths;

    private AhoCorasickAutomaton(int[] patternLengths)
    {
        _patternLengths = patternLengths;
    }

    public static AhoCorasickAutomaton Build(IReadOnlyList<string> patterns)
    {
        var lengths = new int[patterns.Count];
        var ac = new AhoCorasickAutomaton(lengths);

        for (int pIdx = 0; pIdx < patterns.Count; pIdx++)
        {
            string pat = patterns[pIdx];
            lengths[pIdx] = pat.Length;
            if (pat.Length == 0) continue;

            int cur = 0;
            foreach (char ch in pat)
            {
                if (!ac._nodes[cur].Next.TryGetValue(ch, out int next))
                {
                    next = ac._nodes.Count;
                    ac._nodes.Add(new Node());
                    ac._nodes[cur].Next[ch] = next;
                }
                cur = next;
            }
            ac._nodes[cur].PatternIds.Add(pIdx);
        }

        // Bangun failure links & dictionary output links via BFS
        var queue = new Queue<int>();
        foreach (var (_, child) in ac._nodes[0].Next)
        {
            ac._nodes[child].Fail = 0;
            ac._nodes[child].OutputLink = 0;
            queue.Enqueue(child);
        }

        while (queue.Count > 0)
        {
            int u = queue.Dequeue();
            foreach (var (ch, v) in ac._nodes[u].Next)
            {
                int f = ac._nodes[u].Fail;
                while (f != 0 && !ac._nodes[f].Next.ContainsKey(ch))
                {
                    f = ac._nodes[f].Fail;
                }
                int failTarget = ac._nodes[f].Next.TryGetValue(ch, out int fn) ? fn : 0;
                ac._nodes[v].Fail = failTarget;
                ac._nodes[v].OutputLink = ac._nodes[failTarget].PatternIds.Count > 0
                    ? failTarget
                    : ac._nodes[failTarget].OutputLink;
                queue.Enqueue(v);
            }
        }

        return ac;
    }

    public List<PatternMatch> FindAllMatches(string text)
    {
        var results = new List<PatternMatch>();
        int state = 0;

        for (int i = 0; i < text.Length; i++)
        {
            char ch = text[i];
            while (state != 0 && !_nodes[state].Next.ContainsKey(ch))
            {
                state = _nodes[state].Fail;
            }
            state = _nodes[state].Next.TryGetValue(ch, out int next) ? next : 0;

            for (int outNode = state; outNode != 0; outNode = _nodes[outNode].OutputLink)
            {
                foreach (int pIdx in _nodes[outNode].PatternIds)
                {
                    results.Add(new PatternMatch(i - _patternLengths[pIdx] + 1, pIdx));
                }
            }
        }

        results.Sort((a, b) => a.StartIndex != b.StartIndex
            ? a.StartIndex.CompareTo(b.StartIndex)
            : a.PatternIndex.CompareTo(b.PatternIndex));
        return results;
    }
}

public static class SuffixArrayAlgorithms
{
    /// <summary>
    /// Membangun Suffix Array dalam O(n log n) menggunakan Prefix Doubling & Counting Sort.
    /// </summary>
    public static int[] BuildSuffixArray(string s)
    {
        int n = s.Length;
        if (n == 0) return [];
        if (n == 1) return [0];

        var sa = new int[n];
        var rk = new int[n];
        var tmp = new int[n];
        var cnt = new int[Math.Max(256, n)];

        int alphabet = 256;
        for (int i = 0; i < n; i++)
        {
            int c = s[i];
            if (c >= alphabet) alphabet = c + 1;
        }
        if (alphabet > cnt.Length) cnt = new int[alphabet];

        for (int i = 0; i < n; i++)
        {
            rk[i] = s[i];
            cnt[rk[i]]++;
        }
        for (int i = 1; i < alphabet; i++) cnt[i] += cnt[i - 1];
        for (int i = n - 1; i >= 0; i--) sa[--cnt[rk[i]]] = i;

        for (int k = 1; k < n; k <<= 1)
        {
            int p = 0;
            for (int i = n - k; i < n; i++) tmp[p++] = i;
            for (int i = 0; i < n; i++)
            {
                if (sa[i] >= k) tmp[p++] = sa[i] - k;
            }

            int classes = Math.Max(alphabet, n);
            if (cnt.Length < classes) cnt = new int[classes];
            Array.Fill(cnt, 0, 0, classes);

            for (int i = 0; i < n; i++) cnt[rk[tmp[i]]]++;
            for (int i = 1; i < classes; i++) cnt[i] += cnt[i - 1];
            for (int i = n - 1; i >= 0; i--)
            {
                int idx = tmp[i];
                sa[--cnt[rk[idx]]] = idx;
            }

            tmp[sa[0]] = 0;
            int rankCount = 1;
            for (int i = 1; i < n; i++)
            {
                int cur = sa[i];
                int prev = sa[i - 1];
                int cur2 = cur + k < n ? rk[cur + k] : -1;
                int prev2 = prev + k < n ? rk[prev + k] : -1;
                if (rk[cur] != rk[prev] || cur2 != prev2) rankCount++;
                tmp[cur] = rankCount - 1;
            }
            Array.Copy(tmp, rk, n);
            alphabet = rankCount;
            if (rankCount == n) break;
        }

        return sa;
    }

    /// <summary>
    /// Algoritma Kasai O(n): lcp[i] = panjang LCP antara suffix sa[i] dan sa[i + 1].
    /// </summary>
    public static int[] BuildLcpArray(string s, int[] sa)
    {
        int n = s.Length;
        if (n <= 1) return [];

        var rank = new int[n];
        for (int i = 0; i < n; i++) rank[sa[i]] = i;

        var lcp = new int[n - 1];
        int k = 0;
        for (int i = 0; i < n; i++)
        {
            int r = rank[i];
            if (r == n - 1)
            {
                k = 0;
                continue;
            }
            int j = sa[r + 1];
            while (i + k < n && j + k < n && s[i + k] == s[j + k]) k++;
            lcp[r] = k;
            if (k > 0) k--;
        }
        return lcp;
    }
}
