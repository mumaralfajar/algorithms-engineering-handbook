using System.Text;
using Xunit;
using MiniStorage;

namespace MiniStorage.Tests;

public sealed class MiniStorageM3Tests
{
    [Fact]
    public void CompactionPlanner_DpBeatsGreedyAndRespectsBudget()
    {
        var candidates = new List<SstSegmentCandidate>
        {
            new(0, SizeBytes: 60, ReclaimableScore: 60),
            new(1, SizeBytes: 50, ReclaimableScore: 45),
            new(2, SizeBytes: 50, ReclaimableScore: 45)
        };
        int budget = 100;

        var dp = CompactionPlanner.PlanOptimalCompaction(candidates, budget);
        var greedy = CompactionPlanner.PlanGreedyCompaction(candidates, budget);

        Assert.Equal(90, dp.TotalScore);
        Assert.Equal([1, 2], dp.SelectedIds);
        Assert.True(dp.TotalScore >= greedy.TotalScore);
    }

    [Fact]
    public void MiniStorageEngineM3_CompactionTombstonePurgeAndFuzzOracle()
    {
        string walPath = Path.Combine(Path.GetTempPath(), $"ministorage-m3-{Guid.NewGuid():N}.wal");
        try
        {
            var rng = new Random(20260403);
            var oracle = new SortedDictionary<string, byte[]>(StringComparer.Ordinal);

            using (var sut = new MiniStorageEngineM3(walPath, cacheCapacity: 12, memTableFlushThreshold: 8))
            {
                for (int step = 0; step < 600; step++)
                {
                    string key = $"k-{rng.Next(0, 80):D3}";
                    int op = rng.Next(100);
                    if (op < 60)
                    {
                        byte[] val = Encoding.UTF8.GetBytes($"v-{step}");
                        sut.Put(key, val);
                        oracle[key] = val;
                    }
                    else if (op < 85)
                    {
                        sut.Delete(key);
                        oracle.Remove(key);
                    }
                    else
                    {
                        bool expFound = oracle.TryGetValue(key, out var expVal);
                        bool actFound = sut.TryGet(key, out var actVal);
                        Assert.Equal(expFound, actFound);
                        if (expFound) Assert.Equal(expVal, actVal);
                    }

                    if (step % 100 == 0 && sut.SstBlockCount >= 2)
                    {
                        sut.CompactWithinBudget(10_000);
                        sut.AssertInvariants();
                    }
                }
                sut.AssertInvariants();
            }

            // Re-open & verify WAL crash recovery
            using (var recovered = new MiniStorageEngineM3(walPath, cacheCapacity: 12, memTableFlushThreshold: 8))
            {
                recovered.AssertInvariants();
                for (int i = 0; i < 80; i++)
                {
                    string key = $"k-{i:D3}";
                    bool expFound = oracle.TryGetValue(key, out var expVal);
                    bool actFound = recovered.TryGet(key, out var actVal);
                    Assert.Equal(expFound, actFound);
                    if (expFound) Assert.Equal(expVal, actVal);
                }
            }
        }
        finally
        {
            if (File.Exists(walPath)) File.Delete(walPath);
        }
    }
}
