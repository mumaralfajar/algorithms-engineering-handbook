using Xunit;
using RedBlackTreeLab;

namespace RedBlackTreeLab.Tests;

public sealed class RedBlackTreeTests
{
    [Fact]
    public void SequentialInsertions_RespectRedBlackHeightBound()
    {
        const int n = 4000;
        var tree = new RedBlackTree<int, int>();
        for (int i = 0; i < n; i++)
        {
            tree.Insert(i, i * 2);
        }
        tree.AssertInvariants();
        double maxAllowed = 2.0 * Math.Log2(n + 1);
        Assert.True(tree.Height <= maxAllowed, $"Height {tree.Height} melebihi batas {maxAllowed}");
        Assert.True(tree.BlackHeight >= 1);
    }

    [Fact]
    public void FuzzDifferentialOracle_4000Operations_MatchesSortedDictionary()
    {
        var rng = new Random(202615);
        var sut = new RedBlackTree<int, int>();
        var oracle = new SortedDictionary<int, int>();

        for (int step = 0; step < 4000; step++)
        {
            int key = rng.Next(0, 500);
            int op = rng.Next(100);
            if (op < 55)
            {
                int val = rng.Next(100_000);
                sut.Insert(key, val);
                oracle[key] = val;
            }
            else if (op < 85)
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

            if (step % 100 == 0)
            {
                sut.AssertInvariants();
                Assert.Equal(oracle.Count, sut.Count);
            }
        }

        sut.AssertInvariants();
        foreach (var kv in oracle)
        {
            Assert.True(sut.TryGet(kv.Key, out int v));
            Assert.Equal(kv.Value, v);
        }
    }
}
