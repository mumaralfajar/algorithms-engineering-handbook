using AdvancedStringLab;
using Xunit;

namespace AdvancedStringLab.Tests;

public sealed class AdvancedStringTests
{
    [Fact]
    public void DifferentialOracle_AhoCorasickMatchesNaiveMultiPattern()
    {
        string[] patterns = ["he", "she", "his", "hers", "a", "aa", "aaa"];
        var ac = AhoCorasickAutomaton.Build(patterns);
        string text = "ushersaaahehis";

        var expected = new List<PatternMatch>();
        for (int pIdx = 0; pIdx < patterns.Length; pIdx++)
        {
            string pat = patterns[pIdx];
            for (int i = 0; i <= text.Length - pat.Length; i++)
            {
                if (text.AsSpan(i, pat.Length).SequenceEqual(pat))
                    expected.Add(new PatternMatch(i, pIdx));
            }
        }
        expected.Sort((a, b) => a.StartIndex != b.StartIndex
            ? a.StartIndex.CompareTo(b.StartIndex)
            : a.PatternIndex.CompareTo(b.PatternIndex));

        Assert.Equal(expected, ac.FindAllMatches(text));
    }

    [Fact]
    public void DifferentialOracle_SuffixArrayAndKasaiLcpMatchNaive()
    {
        var rng = new Random(202632);
        var samples = new List<string> { "banana", "mississippi", "aaaaaa" };
        for (int tc = 0; tc < 25; tc++)
        {
            int n = rng.Next(2, 45);
            var chars = new char[n];
            for (int i = 0; i < n; i++) chars[i] = (char)('a' + rng.Next(4));
            samples.Add(new string(chars));
        }

        foreach (string s in samples)
        {
            int[] expectedSa = Enumerable.Range(0, s.Length)
                .OrderBy(i => s.Substring(i), StringComparer.Ordinal)
                .ToArray();
            int[] sa = SuffixArrayAlgorithms.BuildSuffixArray(s);
            Assert.Equal(expectedSa, sa);

            var expectedLcp = new int[s.Length - 1];
            for (int i = 0; i < s.Length - 1; i++)
            {
                string a = s.Substring(sa[i]);
                string b = s.Substring(sa[i + 1]);
                int k = 0;
                while (k < a.Length && k < b.Length && a[k] == b[k]) k++;
                expectedLcp[i] = k;
            }
            Assert.Equal(expectedLcp, SuffixArrayAlgorithms.BuildLcpArray(s, sa));
        }
    }
}
