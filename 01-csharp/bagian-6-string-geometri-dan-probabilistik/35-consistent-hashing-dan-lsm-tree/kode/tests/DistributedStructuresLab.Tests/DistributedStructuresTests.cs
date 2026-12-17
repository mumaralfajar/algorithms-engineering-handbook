using DistributedStructuresLab;
using Xunit;

namespace DistributedStructuresLab.Tests;

public sealed class DistributedStructuresTests
{
    [Fact]
    public void ConsistentHashRing_BalancesLoadAndMinimizesKeyMovementOnScaling()
    {
        var ring = new ConsistentHashRing(virtualNodesPerPhysical: 128);
        ring.AddNode("node-a");
        ring.AddNode("node-b");
        ring.AddNode("node-c");
        ring.AddNode("node-d");

        const int totalKeys = 10_000;
        var before = new string[totalKeys];
        var counts = new Dictionary<string, int>(StringComparer.Ordinal);
        for (int i = 0; i < totalKeys; i++)
        {
            string owner = ring.GetNode($"key:{i}");
            before[i] = owner;
            counts[owner] = counts.GetValueOrDefault(owner) + 1;
        }

        foreach (int c in counts.Values)
        {
            Assert.InRange(c, 1500, 3500); // Rata-rata ideal = 2500
        }

        ring.AddNode("node-e");
        int moved = 0;
        for (int i = 0; i < totalKeys; i++)
        {
            if (ring.GetNode($"key:{i}") != before[i]) moved++;
        }

        // Penambahan 1 node ke 4 node idealnya memindahkan ~20% kunci (2000)
        Assert.InRange(moved, 1000, 3200);
    }

    [Fact]
    public void MiniLsmWithBloom_HandlesUpdatesTombstonesAndSkipsAbsentLookups()
    {
        var lsm = new MiniLsmWithBloom(flushThreshold: 10);
        for (int i = 0; i < 45; i++)
        {
            lsm.Put($"k:{i:D3}", $"v1:{i}");
        }
        lsm.Put("k:005", "v2:5");
        lsm.Delete("k:010");
        lsm.Flush();

        Assert.True(lsm.RunCount >= 4);
        Assert.True(lsm.TryGet("k:005", out string? v5));
        Assert.Equal("v2:5", v5);
        Assert.False(lsm.TryGet("k:010", out _));

        for (int i = 0; i < 200; i++)
        {
            Assert.False(lsm.TryGet($"missing:{i}", out _));
        }
        Assert.True(lsm.BloomFilterSkips > lsm.SstScans * 5);
    }
}
