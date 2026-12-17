using Xunit;
using AvlTreeLab;

namespace AvlTreeLab.Tests;

public sealed class AvlTreeTests
{
    [Fact]
    public void FourRotations_LL_RR_LR_RL_MaintainBalanceAndHeight()
    {
        // LL: 30, 20, 10
        var ll = new AvlTree<int, int>();
        foreach (int k in new[] { 30, 20, 10 }) ll.Insert(k, k);
        ll.AssertInvariants();
        Assert.Equal(2, ll.Height);

        // RR: 10, 20, 30
        var rr = new AvlTree<int, int>();
        foreach (int k in new[] { 10, 20, 30 }) rr.Insert(k, k);
        rr.AssertInvariants();
        Assert.Equal(2, rr.Height);

        // LR: 30, 10, 20
        var lr = new AvlTree<int, int>();
        foreach (int k in new[] { 30, 10, 20 }) lr.Insert(k, k);
        lr.AssertInvariants();
        Assert.Equal(2, lr.Height);

        // RL: 10, 30, 20
        var rl = new AvlTree<int, int>();
        foreach (int k in new[] { 10, 30, 20 }) rl.Insert(k, k);
        rl.AssertInvariants();
        Assert.Equal(2, rl.Height);
    }

    [Fact]
    public void SequentialInsertions_RespectFibonacciHeightBound()
    {
        const int n = 5000;
        var tree = new AvlTree<int, int>();
        for (int i = 0; i < n; i++)
        {
            tree.Insert(i, i);
        }
        tree.AssertInvariants();
        double maxAllowed = 1.4404 * Math.Log2(n + 2);
        Assert.True(tree.Height <= maxAllowed, $"Height {tree.Height} melebihi batas {maxAllowed}");
    }

    [Fact]
    public void FuzzDifferentialOracle_3000Operations_MatchesSortedDictionary()
    {
        var rng = new Random(202614);
        var sut = new AvlTree<int, int>();
        var oracle = new SortedDictionary<int, int>();

        for (int step = 0; step < 3000; step++)
        {
            int key = rng.Next(0, 600);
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

            if (step % 250 == 0)
            {
                sut.AssertInvariants();
                Assert.Equal(oracle.Count, sut.Count);
            }
        }
        sut.AssertInvariants();
    }
}
