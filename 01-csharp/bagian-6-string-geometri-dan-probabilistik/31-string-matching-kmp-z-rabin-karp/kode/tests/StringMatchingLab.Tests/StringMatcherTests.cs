using StringMatchingLab;
using Xunit;

namespace StringMatchingLab.Tests;

public sealed class StringMatcherTests
{
    private static List<int> NaiveSearch(string text, string pattern)
    {
        var res = new List<int>();
        if (pattern.Length == 0 || pattern.Length > text.Length) return res;
        for (int i = 0; i <= text.Length - pattern.Length; i++)
        {
            if (text.AsSpan(i, pattern.Length).SequenceEqual(pattern))
                res.Add(i);
        }
        return res;
    }

    [Fact]
    public void DifferentialOracle_KmpZAndRabinKarpMatchNaiveSearch()
    {
        var rng = new Random(202631);
        for (int tc = 0; tc < 40; tc++)
        {
            int n = rng.Next(1, 120);
            int m = rng.Next(1, 8);
            var textChars = new char[n];
            var patChars = new char[m];
            for (int i = 0; i < n; i++) textChars[i] = (char)('a' + rng.Next(2));
            for (int i = 0; i < m; i++) patChars[i] = (char)('a' + rng.Next(2));

            string text = new(textChars);
            string pat = new(patChars);
            var expected = NaiveSearch(text, pat);

            Assert.Equal(expected, StringMatcher.KmpSearch(text, pat));
            Assert.Equal(expected, StringMatcher.ZAlgorithmSearch(text, pat));
            Assert.Equal(expected, StringMatcher.RabinKarpSearch(text, pat));
        }
    }

    [Fact]
    public void EdgeCases_OverlappingEmptyAndLongPattern()
    {
        Assert.Equal([0, 1, 2, 3], StringMatcher.KmpSearch("aaaaa", "aa"));
        Assert.Equal([0, 1, 2, 3], StringMatcher.ZAlgorithmSearch("aaaaa", "aa"));
        Assert.Equal([0, 1, 2, 3], StringMatcher.RabinKarpSearch("aaaaa", "aa"));

        Assert.Empty(StringMatcher.KmpSearch("abc", ""));
        Assert.Empty(StringMatcher.KmpSearch("abc", "abcdef"));
        Assert.Empty(StringMatcher.ZAlgorithmSearch("abc", "abcdef"));
        Assert.Empty(StringMatcher.RabinKarpSearch("abc", "abcdef"));
    }
}
