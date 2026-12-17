namespace ExternalSortLab;

public static class ExternalMergeSorter
{
    /// <summary>
    /// Menggabungkan K list terurut dalam O(N log K) menggunakan Min-Heap berukuran K.
    /// </summary>
    public static List<int> KWayMerge(IReadOnlyList<IReadOnlyList<int>> sortedRuns)
    {
        var pq = new PriorityQueue<(int RunIndex, int ElementIndex), int>();
        int totalCount = 0;

        for (int r = 0; r < sortedRuns.Count; r++)
        {
            totalCount += sortedRuns[r].Count;
            if (sortedRuns[r].Count > 0)
            {
                pq.Enqueue((r, 0), sortedRuns[r][0]);
            }
        }

        var result = new List<int>(totalCount);
        while (pq.TryDequeue(out var item, out int val))
        {
            result.Add(val);
            int nextIdx = item.ElementIndex + 1;
            if (nextIdx < sortedRuns[item.RunIndex].Count)
            {
                pq.Enqueue((item.RunIndex, nextIdx), sortedRuns[item.RunIndex][nextIdx]);
            }
        }
        return result;
    }

    /// <summary>
    /// External Merge Sort: memecah file input menjadi run file terurut maksimal maxIntegersPerRun di disk,
    /// lalu streaming K-way merge ke outputPath tanpa memuat seluruh dataset ke RAM.
    /// Mengembalikan jumlah run file yang dihasilkan.
    /// </summary>
    public static int ExternalSortFile(string inputPath, string outputPath, int maxIntegersPerRun)
    {
        if (maxIntegersPerRun <= 0) throw new ArgumentOutOfRangeException(nameof(maxIntegersPerRun));

        string tempDir = Path.Combine(Path.GetDirectoryName(Path.GetFullPath(outputPath))!, $"runs-{Guid.NewGuid():N}");
        Directory.CreateDirectory(tempDir);
        var runFiles = new List<string>();

        try
        {
            // Fase 1: Run Generation
            using (var reader = new StreamReader(inputPath))
            {
                var buffer = new List<int>(maxIntegersPerRun);
                string? line;
                while ((line = reader.ReadLine()) is not null)
                {
                    if (string.IsNullOrWhiteSpace(line)) continue;
                    buffer.Add(int.Parse(line));
                    if (buffer.Count == maxIntegersPerRun)
                    {
                        runFiles.Add(WriteSortedRun(tempDir, runFiles.Count, buffer));
                        buffer.Clear();
                    }
                }
                if (buffer.Count > 0)
                {
                    runFiles.Add(WriteSortedRun(tempDir, runFiles.Count, buffer));
                }
            }

            // Fase 2: Streaming K-Way Merge
            var readers = new List<StreamReader>(runFiles.Count);
            var pq = new PriorityQueue<int, int>();
            try
            {
                for (int i = 0; i < runFiles.Count; i++)
                {
                    var sr = new StreamReader(runFiles[i]);
                    readers.Add(sr);
                    if (TryReadNextInt(sr, out int val))
                    {
                        pq.Enqueue(i, val);
                    }
                }

                using var writer = new StreamWriter(outputPath);
                while (pq.TryDequeue(out int runIdx, out int minVal))
                {
                    writer.WriteLine(minVal);
                    if (TryReadNextInt(readers[runIdx], out int nextVal))
                    {
                        pq.Enqueue(runIdx, nextVal);
                    }
                }
            }
            finally
            {
                foreach (var sr in readers) sr.Dispose();
            }

            return runFiles.Count;
        }
        finally
        {
            if (Directory.Exists(tempDir)) Directory.Delete(tempDir, recursive: true);
        }
    }

    private static string WriteSortedRun(string dir, int index, List<int> buffer)
    {
        buffer.Sort();
        string path = Path.Combine(dir, $"run_{index:D4}.tmp");
        using var sw = new StreamWriter(path);
        for (int i = 0; i < buffer.Count; i++) sw.WriteLine(buffer[i]);
        return path;
    }

    private static bool TryReadNextInt(StreamReader sr, out int value)
    {
        string? line;
        while ((line = sr.ReadLine()) is not null)
        {
            if (!string.IsNullOrWhiteSpace(line))
            {
                value = int.Parse(line);
                return true;
            }
        }
        value = 0;
        return false;
    }
}
