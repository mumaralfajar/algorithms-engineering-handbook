using Xunit;
using OrderStatTreeLab;

namespace OrderStatTreeLab.Tests;

public sealed class OrderStatisticBstTests
{
    [Fact]
    public void HibbardDeletion_AllThreeCases_PreservesInvariants()
    {
        var tree = new OrderStatisticBst<int, string>();
        foreach (int k in new[] { 20, 10, 30, 5, 15, 25, 40, 22 })
            tree.Insert(k, $"v{k}");

        tree.AssertInvariants();

        // Kasus 1: leaf (5)
        Assert.True(tree.Remove(5));
        // Kasus 2: satu anak (25 hanya punya anak kiri 22)
        Assert.True(tree.Remove(25));
        // Kasus 3: dua anak (20 -> successor 22)
        Assert.True(tree.Remove(20));

        tree.AssertInvariants();
        Assert.Equal([10, 15, 22, 30, 40], tree.InOrder().Select(kv => kv.Key).ToArray());
        Assert.True(tree.TrySuccessor(15, out int succ) && succ == 22);
        Assert.True(tree.TryPredecessor(22, out int pred) && pred == 15);
    }

    [Fact]
    public void FuzzDifferentialOracle_SelectAndRank_MatchesSortedDictionary()
    {
        var rng = new Random(202613);
        var sut = new OrderStatisticBst<int, int>();
        var oracle = new SortedDictionary<int, int>();

        for (int step = 0; step < 2000; step++)
        {
            int key = rng.Next(0, 300);
            int op = rng.Next(100);
            if (op < 55)
            {
                int val = rng.Next(10_000);
                sut.Insert(key, val);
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

            if (step % 150 == 0)
            {
                sut.AssertInvariants();
                var keys = oracle.Keys.ToArray();
                Assert.Equal(keys.Length, sut.Count);
                for (int r = 0; r < keys.Length; r += Math.Max(1, keys.Length / 7))
                {
                    var selected = sut.Select(r);
                    Assert.Equal(keys[r], selected.Key);
                    Assert.Equal(r, sut.Rank(keys[r]));
                }
            }
        }

        sut.AssertInvariants();
        Assert.Throws<ArgumentOutOfRangeException>(() => sut.Select(-1));
        Assert.Throws<ArgumentOutOfRangeException>(() => sut.Select(sut.Count));
    }
}
