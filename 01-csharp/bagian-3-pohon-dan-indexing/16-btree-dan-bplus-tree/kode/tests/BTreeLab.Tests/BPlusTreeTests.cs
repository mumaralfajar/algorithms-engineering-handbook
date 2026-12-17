using Xunit;
using BTreeLab;

namespace BTreeLab.Tests;

public sealed class BPlusTreeTests
{
    [Fact]
    public void RangeScan_AcrossMultipleLeaves_ReturnsExactOrderedSlice()
    {
        var tree = new BPlusTree<int, string>(minDegree: 2);
        for (int i = 100; i >= 1; i--)
        {
            tree.Put(i, $"val-{i}");
        }
        tree.AssertInvariants();
        Assert.True(tree.Height >= 3);

        var slice = tree.RangeScan(25, 42);
        Assert.Equal(18, slice.Count);
        for (int i = 0; i < slice.Count; i++)
        {
            Assert.Equal(25 + i, slice[i].Key);
            Assert.Equal($"val-{25 + i}", slice[i].Value);
        }
    }

    [Fact]
    public void FuzzDifferentialOracle_MinDegree2And4_MatchesSortedDictionary()
    {
        foreach (int degree in new[] { 2, 4 })
        {
            var rng = new Random(202616 + degree);
            var sut = new BPlusTree<int, int>(minDegree: degree);
            var oracle = new SortedDictionary<int, int>();

            for (int step = 0; step < 3000; step++)
            {
                int key = rng.Next(0, 450);
                int op = rng.Next(100);
                if (op < 55)
                {
                    int val = rng.Next(100_000);
                    sut.Put(key, val);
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

                if (step % 250 == 0)
                {
                    sut.AssertInvariants();
                    Assert.Equal(oracle.Count, sut.Count);
                }
            }

            sut.AssertInvariants();
            var fullScan = sut.RangeScan(0, 500);
            Assert.Equal(oracle.ToArray(), fullScan.ToArray());
        }
    }
}
