using PersistentStructuresLab;
using Xunit;

namespace PersistentStructuresLab.Tests;

public sealed class PersistentStructuresTests
{
    [Fact]
    public void DifferentialOracle_PersistentSegmentTreeBranchingVersionsMatchSnapshots()
    {
        var rng = new Random(202636);
        const int n = 32;
        var initial = new long[n];
        for (int i = 0; i < n; i++) initial[i] = rng.Next(-50, 50);

        var pst = new PersistentSegmentTree(initial);
        var snapshots = new List<long[]> { (long[])initial.Clone() };

        const int updates = 150;
        for (int u = 0; u < updates; u++)
        {
            // Bercabang dari versi historis acak, bukan hanya versi terakhir
            int baseVer = rng.Next(snapshots.Count);
            int idx = rng.Next(n);
            long val = rng.Next(-100, 101);

            int newVer = pst.Update(baseVer, idx, val);
            var nextSnap = (long[])snapshots[baseVer].Clone();
            nextSnap[idx] = val;
            snapshots.Add(nextSnap);
            Assert.Equal(snapshots.Count - 1, newVer);
        }

        // Verifikasi alokasi node O(N + Q log N)
        Assert.True(pst.TotalNodes <= 4 * n + updates * 7);

        for (int q = 0; q < 100; q++)
        {
            int ver = rng.Next(snapshots.Count);
            int l = rng.Next(n);
            int r = rng.Next(l, n);
            long expected = 0;
            for (int i = l; i <= r; i++) expected += snapshots[ver][i];
            Assert.Equal(expected, pst.RangeSum(ver, l, r));
        }
    }

    [Fact]
    public void PersistentStack_SharesStructureAcrossBranches()
    {
        var v0 = PersistentStack<string>.Empty;
        var v1 = v0.Push("alpha");
        var v2 = v1.Push("beta");

        var branchA = v2.Push("gamma-A");
        var branchB = v2.Push("gamma-B");

        Assert.Same(v2, branchA.Tail);
        Assert.Same(v2, branchB.Tail);
        Assert.Equal("gamma-A", branchA.Peek());
        Assert.Equal("gamma-B", branchB.Peek());
        Assert.Equal("beta", v2.Peek());
        Assert.Equal(2, v2.Count);
        Assert.Equal("alpha", branchA.Pop().Pop().Peek());
    }
}
