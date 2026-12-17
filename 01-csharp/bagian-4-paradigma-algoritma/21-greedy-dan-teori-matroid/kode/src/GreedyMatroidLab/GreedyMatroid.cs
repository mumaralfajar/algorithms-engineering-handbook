using System.Text;

namespace GreedyMatroidLab;

public readonly record struct Interval(int Start, int End);
public readonly record struct DeadlineJob(int Id, int Deadline, int Profit);

public static class GreedyMatroid
{
    public static List<Interval> MaxNonOverlappingIntervals(ReadOnlySpan<Interval> intervals)
    {
        var sorted = intervals.ToArray();
        Array.Sort(sorted, (a, b) => a.End != b.End ? a.End.CompareTo(b.End) : a.Start.CompareTo(b.Start));

        var selected = new List<Interval>();
        int lastEnd = int.MinValue;
        foreach (var iv in sorted)
        {
            if (iv.Start >= lastEnd)
            {
                selected.Add(iv);
                lastEnd = iv.End;
            }
        }
        return selected;
    }

    public sealed class HuffmanNode : IComparable<HuffmanNode>
    {
        public char? Symbol { get; init; }
        public int Freq { get; init; }
        public HuffmanNode? Left { get; init; }
        public HuffmanNode? Right { get; init; }
        public bool IsLeaf => Left is null && Right is null;

        public int CompareTo(HuffmanNode? other) =>
            other is null ? 1 : Freq.CompareTo(other.Freq);
    }

    public static (HuffmanNode Root, Dictionary<char, string> Codes) BuildHuffmanCodes(
        IReadOnlyDictionary<char, int> frequencies)
    {
        if (frequencies.Count == 0)
            throw new ArgumentException("Frekuensi tidak boleh kosong");

        var pq = new PriorityQueue<HuffmanNode, int>();
        foreach (var kv in frequencies.OrderBy(x => x.Key))
        {
            if (kv.Value <= 0) throw new ArgumentOutOfRangeException(nameof(frequencies));
            var node = new HuffmanNode { Symbol = kv.Key, Freq = kv.Value };
            pq.Enqueue(node, node.Freq);
        }

        if (pq.Count == 1)
        {
            var only = pq.Dequeue();
            var singleRoot = new HuffmanNode { Freq = only.Freq, Left = only };
            return (singleRoot, new Dictionary<char, string> { [only.Symbol!.Value] = "0" });
        }

        while (pq.Count > 1)
        {
            var left = pq.Dequeue();
            var right = pq.Dequeue();
            var parent = new HuffmanNode { Freq = left.Freq + right.Freq, Left = left, Right = right };
            pq.Enqueue(parent, parent.Freq);
        }

        var root = pq.Dequeue();
        var codes = new Dictionary<char, string>();
        BuildTable(root, string.Empty, codes);
        return (root, codes);

        static void BuildTable(HuffmanNode node, string prefix, Dictionary<char, string> map)
        {
            if (node.IsLeaf)
            {
                map[node.Symbol!.Value] = prefix;
                return;
            }
            if (node.Left is not null) BuildTable(node.Left, prefix + "0", map);
            if (node.Right is not null) BuildTable(node.Right, prefix + "1", map);
        }
    }

    public static string EncodeHuffman(string text, IReadOnlyDictionary<char, string> codes)
    {
        var sb = new StringBuilder(text.Length * 4);
        foreach (char c in text) sb.Append(codes[c]);
        return sb.ToString();
    }

    public static string DecodeHuffman(string bits, HuffmanNode root)
    {
        var sb = new StringBuilder();
        var curr = root;
        foreach (char b in bits)
        {
            curr = b == '0' ? curr.Left! : curr.Right!;
            if (curr.IsLeaf)
            {
                sb.Append(curr.Symbol!.Value);
                curr = root;
            }
        }
        return sb.ToString();
    }

    /// <summary>
    /// Unit-time Job Scheduling dengan deadline & profit (Greedy Matroid).
    /// </summary>
    public static (int TotalProfit, List<int> ScheduledJobIds) ScheduleJobsWithDeadlines(
        ReadOnlySpan<DeadlineJob> jobs)
    {
        var sorted = jobs.ToArray();
        Array.Sort(sorted, (a, b) => b.Profit.CompareTo(a.Profit));
        int maxDeadline = 0;
        foreach (var j in sorted) maxDeadline = Math.Max(maxDeadline, j.Deadline);

        var slots = new int[maxDeadline + 1];
        Array.Fill(slots, -1);
        int totalProfit = 0;
        var chosen = new List<int>();

        foreach (var job in sorted)
        {
            for (int t = Math.Min(maxDeadline, job.Deadline); t >= 1; t--)
            {
                if (slots[t] == -1)
                {
                    slots[t] = job.Id;
                    totalProfit += job.Profit;
                    chosen.Add(job.Id);
                    break;
                }
            }
        }
        return (totalProfit, chosen);
    }
}
