using Xunit;
using TrieRadixLab;

namespace TrieRadixLab.Tests;

public sealed class TrieRadixTests
{
    [Fact]
    public void RadixTree_EdgeSplittingMergingAndPrefixLookup_PreservesInvariants()
    {
        var radix = new RadixTree<int>();
        var trie = new StandardTrie<int>();

        var words = new[] { "", "romane", "romanus", "romulus", "rubens", "ruber", "rubicon", "rubicundus" };
        for (int i = 0; i < words.Length; i++)
        {
            radix.Put(words[i], i + 1);
            trie.Put(words[i], i + 1);
        }

        radix.AssertInvariants();
        Assert.Equal(trie.StartsWith("rub"), radix.StartsWith("rub"));
        Assert.Equal(trie.StartsWith("rom"), radix.StartsWith("rom"));

        Assert.True(radix.Remove("romulus"));
        Assert.True(radix.Remove("romane"));
        radix.AssertInvariants();
        Assert.Equal([new KeyValuePair<string, int>("romanus", 3)], radix.StartsWith("rom"));
    }

    [Fact]
    public void FuzzDifferentialOracle_2000Operations_MatchesDictionary()
    {
        var rng = new Random(202618);
        var sut = new RadixTree<int>();
        var oracle = new Dictionary<string, int>(StringComparer.Ordinal);
        string[] alphabet = ["a", "b", "c", "ab", "ba", "ca"];

        for (int step = 0; step < 2000; step++)
        {
            int len = rng.Next(0, 5);
            string key = string.Concat(Enumerable.Range(0, len).Select(_ => alphabet[rng.Next(alphabet.Length)]));
            int op = rng.Next(100);

            if (op < 55)
            {
                int val = rng.Next(10_000);
                sut.Put(key, val);
                oracle[key] = val;
            }
            else if (op < 80)
            {
                Assert.Equal(oracle.Remove(key), sut.Remove(key));
            }
            else
            {
                bool expectedFound = oracle.TryGetValue(key, out int expectedVal);
                bool actualFound = sut.TryGet(key, out int actualVal);
                Assert.Equal(expectedFound, actualFound);
                if (expectedFound) Assert.Equal(expectedVal, actualVal);
            }

            if (step % 200 == 0)
            {
                sut.AssertInvariants();
                Assert.Equal(oracle.Count, sut.Count);
            }
        }
        sut.AssertInvariants();
    }
}
