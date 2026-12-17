using System.Text;
using Xunit;
using MiniStorage;

namespace MiniStorage.Tests;

public sealed class MiniStorageM2Tests
{
    [Fact]
    public void FlushTombstoneMasking_AndCrashRecovery_PreservesExactState()
    {
        string walPath = Path.Combine(Path.GetTempPath(), $"ministorage-m2-{Guid.NewGuid():N}.wal");
        try
        {
            using (var engine = new MiniStorageEngineM2(walPath, cacheCapacity: 8, memTableFlushThreshold: 4))
            {
                for (int i = 1; i <= 10; i++)
                {
                    engine.Put($"k{i:D2}", Encoding.UTF8.GetBytes($"v{i}"));
                }
                // Hapus k03 (sudah di B+Tree) -> tombstone di MemTable harus menutupi B+Tree
                engine.Delete("k03");
                engine.Put("k05", Encoding.UTF8.GetBytes("v5-updated"));
                engine.AssertInvariants();

                Assert.False(engine.TryGet("k03", out _));
                Assert.True(engine.TryGet("k05", out var v5));
                Assert.Equal("v5-updated", Encoding.UTF8.GetString(v5));

                var scan = engine.RangeScan("k02", "k06");
                Assert.Equal(["k02", "k04", "k05", "k06"], scan.Select(x => x.Key).ToArray());
                Assert.Equal("v5-updated", Encoding.UTF8.GetString(scan.First(x => x.Key == "k05").Value));
            }

            // Re-open dari WAL setelah Dispose()
            using (var recovered = new MiniStorageEngineM2(walPath, cacheCapacity: 8, memTableFlushThreshold: 4))
            {
                recovered.AssertInvariants();
                Assert.False(recovered.TryGet("k03", out _));
                Assert.True(recovered.TryGet("k05", out var v5));
                Assert.Equal("v5-updated", Encoding.UTF8.GetString(v5));
            }
        }
        finally
        {
            if (File.Exists(walPath)) File.Delete(walPath);
        }
    }

    [Fact]
    public void FuzzDifferentialOracle_1500Ops_MatchesSortedDictionary()
    {
        string walPath = Path.Combine(Path.GetTempPath(), $"ministorage-m2-fuzz-{Guid.NewGuid():N}.wal");
        try
        {
            var rng = new Random(20260202);
            using var sut = new MiniStorageEngineM2(walPath, cacheCapacity: 16, memTableFlushThreshold: 20, bPlusMinDegree: 3);
            var oracle = new SortedDictionary<string, byte[]>(StringComparer.Ordinal);

            for (int step = 0; step < 1500; step++)
            {
                string key = $"key-{rng.Next(0, 120):D3}";
                int op = rng.Next(100);
                if (op < 55)
                {
                    byte[] val = Encoding.UTF8.GetBytes($"val-{step}");
                    sut.Put(key, val);
                    oracle[key] = val;
                }
                else if (op < 80)
                {
                    sut.Delete(key);
                    oracle.Remove(key);
                }
                else
                {
                    bool expectedFound = oracle.TryGetValue(key, out var expectedVal);
                    bool actualFound = sut.TryGet(key, out var actualVal);
                    Assert.Equal(expectedFound, actualFound);
                    if (expectedFound) Assert.Equal(expectedVal, actualVal);
                }

                if (step % 150 == 0)
                {
                    sut.AssertInvariants();
                    var scan = sut.RangeScan("key-020", "key-080");
                    var expectedScan = oracle
                        .Where(kv => string.CompareOrdinal(kv.Key, "key-020") >= 0 && string.CompareOrdinal(kv.Key, "key-080") <= 0)
                        .ToList();
                    Assert.Equal(expectedScan.Select(x => x.Key), scan.Select(x => x.Key));
                }
            }
            sut.AssertInvariants();
        }
        finally
        {
            if (File.Exists(walPath)) File.Delete(walPath);
        }
    }
}
