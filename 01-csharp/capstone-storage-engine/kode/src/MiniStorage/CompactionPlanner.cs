namespace MiniStorage;

public readonly record struct SstSegmentCandidate(int Id, int SizeBytes, int ReclaimableScore);

/// <summary>
/// Perencana pemilihan segmen compaction SSTable dalam batas anggaran I/O
/// menggunakan 0/1 Knapsack DP (optimal) dan Greedy Ratio (baseline).
/// </summary>
public static class CompactionPlanner
{
    public static (int TotalScore, List<int> SelectedIds) PlanOptimalCompaction(
        IReadOnlyList<SstSegmentCandidate> candidates,
        int ioBudgetBytes)
    {
        if (ioBudgetBytes < 0) throw new ArgumentOutOfRangeException(nameof(ioBudgetBytes));
        int n = candidates.Count;
        var dp = new int[n + 1, ioBudgetBytes + 1];

        for (int i = 1; i <= n; i++)
        {
            int w = candidates[i - 1].SizeBytes;
            int v = candidates[i - 1].ReclaimableScore;
            for (int b = 0; b <= ioBudgetBytes; b++)
            {
                int best = dp[i - 1, b];
                if (w <= b) best = Math.Max(best, dp[i - 1, b - w] + v);
                dp[i, b] = best;
            }
        }

        var selected = new List<int>();
        int rem = ioBudgetBytes;
        for (int i = n; i >= 1; i--)
        {
            if (dp[i, rem] != dp[i - 1, rem])
            {
                selected.Add(candidates[i - 1].Id);
                rem -= candidates[i - 1].SizeBytes;
            }
        }
        selected.Reverse();
        return (dp[n, ioBudgetBytes], selected);
    }

    public static (int TotalScore, List<int> SelectedIds) PlanGreedyCompaction(
        IReadOnlyList<SstSegmentCandidate> candidates,
        int ioBudgetBytes)
    {
        if (ioBudgetBytes < 0) throw new ArgumentOutOfRangeException(nameof(ioBudgetBytes));
        var sorted = candidates
            .OrderByDescending(c => c.SizeBytes == 0 ? double.MaxValue : (double)c.ReclaimableScore / c.SizeBytes)
            .ToList();

        int used = 0;
        int score = 0;
        var selected = new List<int>();
        foreach (var c in sorted)
        {
            if (used + c.SizeBytes <= ioBudgetBytes)
            {
                used += c.SizeBytes;
                score += c.ReclaimableScore;
                selected.Add(c.Id);
            }
        }
        selected.Sort();
        return (score, selected);
    }
}
