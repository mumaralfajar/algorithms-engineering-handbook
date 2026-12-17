using System.Text;
using MiniStorage;
using Xunit;

namespace MiniStorage.Tests;

public sealed class MiniStorageM4Tests : IDisposable
{
    private readonly string _tempDir;

    public MiniStorageM4Tests()
    {
        _tempDir = Path.Combine(Path.GetTempPath(), $"ministorage-m4-{Guid.NewGuid():N}");
        Directory.CreateDirectory(_tempDir);
    }

    public void Dispose()
    {
        if (Directory.Exists(_tempDir))
            Directory.Delete(_tempDir, recursive: true);
    }

    [Fact]
    public void DependencyGraph_TopologicalOrderSccsAndReachability()
    {
        var graph = new CompactionDependencyGraph();
        // Snapshot -1 -> SSTable 1, 2; SSTable 2 -> SSTable 1; SSTable 3 yatim
        Assert.True(graph.TryAddDependencyAcyclic(2, 1));
        Assert.True(graph.TryAddDependencyAcyclic(-1, 2));
        Assert.True(graph.TryAddDependencyAcyclic(-1, 1));
        graph.AddNode(3);

        // Penolakan siklus
        Assert.False(graph.TryAddDependencyAcyclic(1, -1));

        Assert.True(graph.TryTopologicalOrder(out var order));
        var pos = new Dictionary<long, int>();
        for (int i = 0; i < order.Count; i++) pos[order[i]] = i;
        Assert.True(pos[1] < pos[2]);
        Assert.True(pos[2] < pos[-1]);

        var unreachable = graph.FindUnreachableNodes(new HashSet<long> { -1 });
        Assert.Equal([3L], unreachable);

        // Simulasi metadata korup dengan siklus 10 <-> 11
        graph.AddDependencyUnchecked(10, 11);
        graph.AddDependencyUnchecked(11, 10);
        Assert.False(graph.TryTopologicalOrder(out _));
        var sccs = graph.FindStronglyConnectedComponents();
        Assert.Contains(sccs, c => c.Count == 2 && c[0] == 10 && c[1] == 11);
    }

    [Fact]
    public void EngineM4_SnapshotProtectsCompactedBlocksUntilReleasedAndRejectsCycles()
    {
        string walPath = Path.Combine(_tempDir, "wal.log");
        using var engine = new MiniStorageEngineM4(walPath, cacheCapacity: 16, memTableFlushThreshold: 2);

        engine.Put("a", Encoding.UTF8.GetBytes("1"));
        engine.Put("b", Encoding.UTF8.GetBytes("2")); // flush gen 1
        engine.Put("c", Encoding.UTF8.GetBytes("3"));
        engine.Put("d", Encoding.UTF8.GetBytes("4")); // flush gen 2

        Assert.Equal(2, engine.LiveSstBlockCount);
        engine.CreateSnapshot("snap-1");
        engine.CreateSnapshot("snap-2", parentSnapshot: "snap-1");

        // Coba buat siklus antar-snapshot: snap-1 -> snap-2 (ditolak karena snap-2 -> snap-1)
        Assert.False(engine.TryLinkSnapshotDependency("snap-1", "snap-2"));

        // Compaction menggabungkan gen 1 & gen 2 menjadi gen 3
        Assert.True(engine.CompactWithinBudget(1024 * 1024));
        Assert.Equal(1, engine.LiveSstBlockCount);
        Assert.Equal(3, engine.RetainedSstBlockCount);

        // Selama snap-1 masih aktif, gen 1 & 2 tetap terlindungi
        Assert.Empty(engine.CollectUnreferencedBlocks());

        var order = engine.PlanSafeCompactionOrder();
        Assert.Single(order);

        // Lepaskan snap-2 dan snap-1 -> gen 1 & 2 aman di-GC
        Assert.True(engine.ReleaseSnapshot("snap-2"));
        Assert.Empty(engine.CollectUnreferencedBlocks()); // snap-1 masih mem-pin gen 1 & 2

        Assert.True(engine.ReleaseSnapshot("snap-1"));
        var collected = engine.CollectUnreferencedBlocks();
        Assert.Equal([1L, 2L], collected);
        Assert.Equal(1, engine.RetainedSstBlockCount);

        engine.AssertInvariants();
    }
}
