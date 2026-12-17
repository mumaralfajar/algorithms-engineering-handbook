using ExternalSortLab;
using Xunit;

namespace ExternalSortLab.Tests;

public class ExternalSortTests
{
    [Fact]
    public void KWayMerge_ShouldMergeUnevenAndEmptyRunsCorrectly()
    {
        var runs = new List<IReadOnlyList<int>>
        {
            new[] { 1, 5, 9, 20 },
            Array.Empty<int>(),
            new[] { -3, 5, 12 },
            new[] { 0, 2, 100 },
        };

        var merged = ExternalMergeSorter.KWayMerge(runs);
        Assert.Equal([-3, 0, 1, 2, 5, 5, 9, 12, 20, 100], merged);
    }

    [Fact]
    public void ExternalSortFile_ShouldSortDatasetAcrossMultipleDiskRuns()
    {
        string tempDir = Path.Combine(Path.GetTempPath(), $"extsort-{Guid.NewGuid():N}");
        Directory.CreateDirectory(tempDir);
        string inputPath = Path.Combine(tempDir, "input.txt");
        string outputPath = Path.Combine(tempDir, "output.txt");

        try
        {
            var rng = new Random(120);
            int[] data = Enumerable.Range(0, 10_000).Select(_ => rng.Next(-50_000, 50_000)).ToArray();
            File.WriteAllLines(inputPath, data.Select(x => x.ToString()));

            int runCount = ExternalMergeSorter.ExternalSortFile(inputPath, outputPath, maxIntegersPerRun: 750);
            Assert.Equal(14, runCount); // ceil(10000 / 750) = 14 run files di disk

            int[] actual = File.ReadLines(outputPath).Select(int.Parse).ToArray();
            Array.Sort(data);
            Assert.Equal(data, actual);
        }
        finally
        {
            Directory.Delete(tempDir, recursive: true);
        }
    }
}
