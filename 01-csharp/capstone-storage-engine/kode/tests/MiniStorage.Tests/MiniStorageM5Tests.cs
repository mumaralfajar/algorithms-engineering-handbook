using System.Text;
using MiniStorage;
using Xunit;

namespace MiniStorage.Tests;

public sealed class MiniStorageM5Tests : IDisposable
{
    private readonly string _tempDir;

    public MiniStorageM5Tests()
    {
        _tempDir = Path.Combine(Path.GetTempPath(), $"ministorage-m5-{Guid.NewGuid():N}");
        Directory.CreateDirectory(_tempDir);
    }

    public void Dispose()
    {
        if (Directory.Exists(_tempDir))
            Directory.Delete(_tempDir, recursive: true);
    }

    [Fact]
    public void LockFreeMemTable_HandlesParallelWritesReadsAndDrain()
    {
        var mem = new LockFreeMemTable();
        Parallel.For(0, 1000, i =>
        {
            mem.Put($"k:{i:D4}", Encoding.UTF8.GetBytes($"v:{i}"));
        });
        Assert.Equal(1000, mem.Count);

        Parallel.For(0, 1000, i =>
        {
            Assert.True(mem.TryGet($"k:{i:D4}", out var entry));
            Assert.False(entry.IsTombstone);
        });

        var drained = mem.DrainSortedSnapshot();
        Assert.Equal(1000, drained.Count);
        Assert.Equal(0, mem.Count);
        for (int i = 1; i < drained.Count; i++)
        {
            Assert.True(string.CompareOrdinal(drained[i - 1].Key, drained[i].Key) < 0);
        }
    }

    [Fact]
    public void EngineM5_BloomFilterSkipsNegativeLookupsAndMicroBenchmarkSucceeds()
    {
        string walPath = Path.Combine(_tempDir, "wal.log");
        using var engine = new MiniStorageEngineM5(walPath, cacheCapacity: 32, memTableFlushThreshold: 20);

        for (int i = 0; i < 100; i++)
        {
            engine.Put($"key:{i:D4}", Encoding.UTF8.GetBytes($"val:{i}"));
        }
        engine.FlushMemTable();
        Assert.True(engine.LiveSstBlockCount >= 5);

        for (int i = 0; i < 300; i++)
        {
            Assert.False(engine.TryGet($"absent:{i:D4}", out _));
        }
        Assert.True(engine.BloomFilterSkips > engine.SstDiskLookups * 3);

        var bench = engine.RunMicroBenchmark(200);
        Assert.Equal(400, bench.Operations);
        Assert.True(bench.OpsPerSec > 0);
        Assert.True(bench.BloomFilterSkips > 0);
        engine.AssertInvariants();
    }
}
