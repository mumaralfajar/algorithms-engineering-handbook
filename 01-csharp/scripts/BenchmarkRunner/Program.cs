using System.Diagnostics;
using System.Text.Json;
using AdvancedDpLab;
using AdvancedStringLab;
using AllPairsLab;
using ApproximationLab;
using AvlTreeLab;
using BacktrackingLab;
using BTreeLab;
using CacheLocalityLab;
using ComplexityVerifierLab;
using DirectedGraphLab;
using DistributedStructuresLab;
using DpBasicsLab;
using DpOptimizationLab;
using DynamicArrayLab;
using ExternalSortLab;
using GeometryLab;
using GraphTraversalLab;
using GreedyMatroidLab;
using HashTableLab;
using HeapPriorityLab;
using LinearDequeLab;
using LinearSearchLab;
using LinearSortLab;
using LinkedSkipLab;
using MemoryModel;
using MergeTimSortLab;
using MstDsuLab;
using NetworkFlowLab;
using NpReductionLab;
using OrderStatTreeLab;
using OrderStatsLab;
using ParallelLockFreeLab;
using PersistentStructuresLab;
using ProbabilisticLab;
using QuickIntroSortLab;
using RandomizedOnlineLab;
using RangeQueryLab;
using RedBlackTreeLab;
using ShortestPathLab;
using StringMatchingLab;
using TrieRadixLab;
using DotNetPerfLab;

var options = ParseArgs(args);
var specs = BuildSpecs();
if (specs.Count != 42 || specs.Select(spec => spec.ModuleId).Distinct().Count() != 42)
    throw new InvalidOperationException("The benchmark adapter registry must contain exactly M01-M42.");

Console.WriteLine(
    $"Benchmarking {specs.Count} C# algorithm operations on .NET {Environment.Version}; " +
    $"sizes={string.Join(',', options.Sizes)}, warmups={options.Warmups}, repeats={options.Repeats}.");

var results = new List<ModuleResult>(42);
foreach (var spec in specs.OrderBy(spec => spec.ModuleId))
{
    var measurements = new List<Measurement>();
    double? previousMean = null;
    int previousN = 0;
    foreach (int n in spec.Sizes(options.Sizes))
    {
        if (n <= previousN)
            throw new InvalidOperationException($"{spec.ModuleId} produced non-increasing input sizes.");

        for (int i = 0; i < options.Warmups; i++)
            RunBatchAndValidate(spec, n, 32);

        double[] pilotSamples = Enumerable.Range(0, 3)
            .Select(_ => RunAndValidate(spec, n))
            .Order()
            .ToArray();
        double pilotMs = pilotSamples[pilotSamples.Length / 2];
        int maxBatchSize = spec.ReuseWorkload ? 262144 : 8192;
        int batchSize = Math.Clamp((int)Math.Ceiling(15.0 / Math.Max(pilotMs, 0.0001)), 32, maxBatchSize);

        var samples = new double[options.Repeats];
        for (int i = 0; i < options.Repeats; i++)
        {
            Workload reusable = spec.ReuseWorkload ? spec.Prepare(n) : default!;
            Workload[]? freshBatch = spec.ReuseWorkload
                ? null
                : Enumerable.Range(0, batchSize).Select(_ => spec.Prepare(n)).ToArray();
            long start = Stopwatch.GetTimestamp();
            if (freshBatch is null)
            {
                for (int call = 0; call < batchSize; call++) reusable.Run();
            }
            else
            {
                foreach (Workload workload in freshBatch) workload.Run();
            }
            long end = Stopwatch.GetTimestamp();
            samples[i] = (end - start) * 1000.0 / Stopwatch.Frequency / batchSize;
            if (freshBatch is null)
            {
                if (!reusable.Validate())
                    throw new InvalidOperationException($"{spec.ModuleId} correctness check failed at n={n}.");
            }
            else
            {
                foreach (Workload workload in freshBatch)
                {
                    if (!workload.Validate())
                        throw new InvalidOperationException($"{spec.ModuleId} correctness check failed at n={n}.");
                }
            }
        }

        double mean = samples.Average();
        double? ratio = previousMean is > 0 ? mean / previousMean.Value : null;
        measurements.Add(new Measurement(n, samples, mean, ratio));
        Console.WriteLine($"  {spec.ModuleId} n={n}: batch={batchSize}, mean={mean:F6} ms/call");
        previousMean = mean;
        previousN = n;
    }

    results.Add(new ModuleResult(spec.ModuleId, spec.Operation, measurements));
    Console.WriteLine($"Measured {spec.ModuleId}: {spec.Operation}");
}

var report = new BenchmarkReport("CSharp", DateTimeOffset.UtcNow, results);
var json = JsonSerializer.Serialize(report, new JsonSerializerOptions
{
    PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
    WriteIndented = true,
});
await File.WriteAllTextAsync(options.OutputFile, json + Environment.NewLine);
Console.WriteLine($"Wrote {options.OutputFile}");

static double RunAndValidate(BenchmarkSpec spec, int n)
{
    Workload workload = spec.Prepare(n);
    long start = Stopwatch.GetTimestamp();
    workload.Run();
    long end = Stopwatch.GetTimestamp();
    if (!workload.Validate())
        throw new InvalidOperationException($"{spec.ModuleId} warm-up correctness check failed at n={n}.");
    return (end - start) * 1000.0 / Stopwatch.Frequency;
}

static void RunBatchAndValidate(BenchmarkSpec spec, int n, int batchSize)
{
    if (spec.ReuseWorkload)
    {
        Workload workload = spec.Prepare(n);
        for (int i = 0; i < batchSize; i++) workload.Run();
        if (!workload.Validate())
            throw new InvalidOperationException($"{spec.ModuleId} warm-up batch correctness check failed at n={n}.");
        return;
    }

    Workload[] batch = Enumerable.Range(0, batchSize).Select(_ => spec.Prepare(n)).ToArray();
    foreach (Workload workload in batch) workload.Run();
    foreach (Workload workload in batch)
    {
        if (!workload.Validate())
            throw new InvalidOperationException($"{spec.ModuleId} warm-up batch correctness check failed at n={n}.");
    }
}

static (int[] Sizes, int Warmups, int Repeats, string OutputFile) ParseArgs(string[] args)
{
    int[]? sizes = null;
    int warmups = 5;
    int repeats = 9;
    string? outputFile = null;
    for (int i = 0; i < args.Length; i++)
    {
        switch (args[i])
        {
            case "--sizes" when i + 1 < args.Length:
                sizes = args[++i].Split(',').Select(int.Parse).ToArray();
                break;
            case "--warmups" when i + 1 < args.Length:
                warmups = int.Parse(args[++i]);
                break;
            case "--repeats" when i + 1 < args.Length:
                repeats = int.Parse(args[++i]);
                break;
            case "--output-file" when i + 1 < args.Length:
                outputFile = Path.GetFullPath(args[++i]);
                break;
            default:
                throw new ArgumentException($"Unknown or incomplete option: {args[i]}");
        }
    }

    if (sizes is null || sizes.Length < 3 || sizes.Any(size => size < 2) ||
        sizes.Zip(sizes.Skip(1), (left, right) => right == left * 2).Any(isDoubling => !isDoubling))
        throw new ArgumentException("--sizes must contain at least three positive integers that double each step.");
    if (warmups < 0 || repeats < 5)
        throw new ArgumentException("--warmups must be >= 0 and --repeats must be >= 5.");
    if (string.IsNullOrWhiteSpace(outputFile))
        throw new ArgumentException("--output-file is required.");
    return (sizes, warmups, repeats, outputFile);
}

static List<BenchmarkSpec> BuildSpecs()
{
    return
    [
        new("M01", "DataLayouts.SumZContiguous (Point3D scan)", IdentitySizes, n =>
        {
            var points = Enumerable.Range(0, n).Select(i => new Point3D(i, i + 1, i)).ToArray();
            double expected = (double)n * (n - 1) / 2;
            double actual = double.NaN;
            return new(() => actual = DataLayouts.SumZContiguous(points), () => actual == expected);
        }),
        new("M02", "DynamicArray.PushBack n integers", IdentitySizes, n =>
        {
            var array = new DynamicArray<int>();
            return new(() =>
            {
                for (int i = 0; i < n; i++) array.PushBack(i);
            }, () => array.Count == n && array[n - 1] == n - 1);
        }),
        new("M03", "SkipList.TryGet n preloaded keys", IdentitySizes, n =>
        {
            var list = new SkipList<int, int>(seed: 103);
            for (int i = 0; i < n; i++) list.Upsert(i, i * 2);
            long sum = 0;
            return new(() =>
            {
                sum = 0;
                for (int i = 0; i < n; i++)
                {
                    if (!list.TryGet(i, out int value)) throw new InvalidOperationException("Missing key.");
                    sum += value;
                }
            }, () => sum == (long)n * (n - 1));
        }),
        new("M04", "LargestRectangleInHistogram (n heights)", IdentitySizes, n =>
        {
            int[] heights = Enumerable.Range(0, n).Select(i => i % 17 + 1).ToArray();
            long expected = BruteHistogram(heights);
            long actual = -1;
            return new(() => actual = MonotonicAlgorithms.LargestRectangleInHistogram(heights), () => actual == expected);
        }),
        new("M05", "ChainingHashTable.Put n distinct fixed keys", IdentitySizes, n =>
        {
            var table = new ChainingHashTable<int>(initialCapacity: 16, seed: 205);
            return new(() =>
            {
                for (int i = 0; i < n; i++) table.Put(i, i + 1);
            }, () =>
            {
                table.AssertInvariants();
                return table.TryGet(n - 1, out int value) && value == n;
            });
        }),
        new("M06", "MatrixLayouts.SumRowMajor (n by n)", IdentitySizes, n =>
        {
            int[] matrix = Enumerable.Repeat(1, n * n).ToArray();
            long sum = 0;
            return new(() => sum = MatrixLayouts.SumRowMajor(matrix, n, n), () => sum == (long)n * n);
        }),
        new("M07", "SortingAlgorithms.MergeSort n integers", IdentitySizes, n =>
        {
            int[] values = Descending(n);
            int[] expected = Enumerable.Range(0, n).ToArray();
            return new(() => SortingAlgorithms.MergeSort(values, CompareInt), () => values.SequenceEqual(expected));
        }),
        new("M08", "QuickSortVariants.IntroSort n integers", IdentitySizes, n =>
        {
            int[] values = Descending(n);
            int[] expected = Enumerable.Range(0, n).ToArray();
            return new(() => QuickSortVariants.IntroSort(values), () => values.SequenceEqual(expected));
        }),
        new("M09", "DaryMinHeap.Push n integers", IdentitySizes, n =>
        {
            var heap = new DaryMinHeap<int>();
            return new(() =>
            {
                for (int i = n; i > 0; i--) heap.Push(i);
            }, () => heap.Count == n && heap.PeekMin() == 1);
        }),
        new("M10", "LinearSorters.RadixSortInt32 n integers", IdentitySizes, n =>
        {
            int[] values = DeterministicInts(n);
            int[] expected = values.Order().ToArray();
            return new(() => LinearSorters.RadixSortInt32(values), () => values.SequenceEqual(expected));
        }),
        new("M11", "SelectionAlgorithms.MedianOfMediansSelect", IdentitySizes, n =>
        {
            int[] values = Descending(n);
            int k = n / 2;
            int expected = Enumerable.Range(0, n).Order().ElementAt(k);
            int selected = int.MinValue;
            return new(() => selected = SelectionAlgorithms.MedianOfMediansSelect(values, k), () => selected == expected);
        }),
        new("M12", "ExternalMergeSorter.KWayMerge n integers", IdentitySizes, n =>
        {
            int runCount = Math.Min(8, n);
            var runs = new List<IReadOnlyList<int>>(runCount);
            int cursor = 0;
            for (int run = 0; run < runCount; run++)
            {
                int length = n / runCount + (run < n % runCount ? 1 : 0);
                runs.Add(Enumerable.Range(cursor, length).ToArray());
                cursor += length;
            }
            List<int>? merged = null;
            return new(() => merged = ExternalMergeSorter.KWayMerge(runs),
                () => merged is not null && merged.Count == n && merged.Select((value, i) => value == i).All(ok => ok));
        }),
        new("M13", "OrderStatisticBst.Insert n permuted keys", IdentitySizes, n =>
        {
            var tree = new OrderStatisticBst<int, int>();
            int[] keys = Permutation(n);
            return new(() =>
            {
                foreach (int key in keys) tree.Insert(key, key);
            }, () =>
            {
                tree.AssertInvariants();
                return tree.Select(n - 1).Key == n - 1;
            });
        }),
        new("M14", "AvlTree.Insert n permuted keys", IdentitySizes, n =>
        {
            var tree = new AvlTree<int, int>();
            int[] keys = Permutation(n);
            return new(() =>
            {
                foreach (int key in keys) tree.Insert(key, key);
            }, () =>
            {
                tree.AssertInvariants();
                return tree.TryGet(n - 1, out int value) && value == n - 1;
            });
        }),
        new("M15", "RedBlackTree.Insert n permuted keys", IdentitySizes, n =>
        {
            var tree = new RedBlackTree<int, int>();
            int[] keys = Permutation(n);
            return new(() =>
            {
                foreach (int key in keys) tree.Insert(key, key);
            }, () =>
            {
                tree.AssertInvariants();
                return tree.TryGet(n - 1, out int value) && value == n - 1;
            });
        }),
        new("M16", "BPlusTree.Put n permuted keys", IdentitySizes, n =>
        {
            var tree = new BPlusTree<int, int>();
            int[] keys = Permutation(n);
            return new(() =>
            {
                foreach (int key in keys) tree.Put(key, key);
            }, () =>
            {
                tree.AssertInvariants();
                return tree.TryGet(n - 1, out int value) && value == n - 1;
            });
        }),
        new("M17", "FenwickTree.Add n values", IdentitySizes, n =>
        {
            var tree = new FenwickTree(n);
            return new(() =>
            {
                for (int i = 0; i < n; i++) tree.Add(i, 1);
            }, () => tree.RangeSum(0, n - 1) == n);
        }),
        new("M18", "StandardTrie.Put n fixed-width keys", IdentitySizes, n =>
        {
            var trie = new StandardTrie<int>();
            string[] keys = Enumerable.Range(0, n).Select(i => $"key-{i:D6}").ToArray();
            return new(() =>
            {
                for (int i = 0; i < n; i++) trie.Put(keys[i], i);
            }, () => trie.StartsWith("key-").Count == n);
        }),
        new("M19", "DpBasics.EditDistance (two length-n strings)", IdentitySizes, n =>
        {
            string left = new string('a', n);
            string right = string.Concat(Enumerable.Repeat("ab", n / 2)) + (n % 2 == 0 ? "" : "a");
            int expected = ReferenceEditDistance(left, right);
            int actual = -1;
            return new(() => actual = DpBasics.EditDistance(left, right), () => actual == expected);
        }),
        new("M20", "AdvancedDp.MatrixChainOrder (n matrices)", IdentitySizes, n =>
        {
            int[] dimensions = Enumerable.Repeat(2, n + 1).ToArray();
            int cost = -1;
            return new(() => cost = AdvancedDp.MatrixChainOrder(dimensions), () => cost == 8 * (n - 1));
        }),
        new("M21", "GreedyMatroid.MaxNonOverlappingIntervals", IdentitySizes, n =>
        {
            Interval[] intervals = Enumerable.Range(0, n).Select(i => new Interval(i * 2, i * 2 + 1)).ToArray();
            List<Interval>? chosen = null;
            return new(() => chosen = GreedyMatroid.MaxNonOverlappingIntervals(intervals),
                () => chosen is not null && chosen.Count == n);
        }),
        new("M22", "BacktrackingSolvers.BranchAndBoundKnapsack (n items, capacity n/2)", IdentitySizes, n =>
        {
            int[] weights = Enumerable.Repeat(1, n).ToArray();
            int[] values = Enumerable.Repeat(1, n).ToArray();
            (int BestValue, long VisitedNodes) result = default;
            return new(() => result = BacktrackingSolvers.BranchAndBoundKnapsack(weights, values, n / 2),
                () => result.BestValue == n / 2 && result.VisitedNodes > 0);
        }),
        new("M23", "LinearSearchAlgorithms.LowerBound n sorted integers", IdentitySizes, n =>
        {
            int[] sorted = Enumerable.Range(0, n).ToArray();
            int result = -1;
            return new(() => result = LinearSearchAlgorithms.LowerBound(sorted, n / 2), () => result == n / 2);
        }),
        new("M24", "DpOptimizations.PartitionArrayMinSquaredSum (k=4)", IdentitySizes, n =>
        {
            long[] values = Enumerable.Repeat(1L, n).ToArray();
            long result = -1;
            return new(() => result = DpOptimizations.PartitionArrayMinSquaredSum(values, 4),
                () => result == (long)n * n / 4);
        }),
        new("M25", "CsrGraph.BuildDirected + BFS on n-vertex chain", IdentitySizes, n =>
        {
            var edges = Enumerable.Range(0, n - 1).Select(i => (i, i + 1)).ToArray();
            BfsResult? result = null;
            return new(() =>
            {
                var graph = CsrGraph.BuildDirected(n, edges);
                result = graph.BfsShortestPath(0);
            }, () => result is not null && result.Distances[n - 1] == n - 1 &&
                     result.ReconstructPath(n - 1).Length == n);
        }),
        new("M26", "DirectedGraphAlgorithms.TarjanScc on n-vertex chain", IdentitySizes, n =>
        {
            var edges = Enumerable.Range(0, n - 1).Select(i => (i, i + 1)).ToArray();
            List<List<int>>? components = null;
            return new(() => components = DirectedGraphAlgorithms.TarjanScc(n, edges),
                () => components is not null && components.Count == n);
        }),
        new("M27", "DisjointSetUnion.Union n chain links", IdentitySizes, n =>
        {
            var dsu = new DisjointSetUnion(n);
            return new(() =>
            {
                for (int i = 1; i < n; i++) dsu.Union(i - 1, i);
            }, () => dsu.Find(0) == dsu.Find(n - 1));
        }),
        new("M28", "BellmanFord on reverse-ordered n-vertex chain", IdentitySizes, n =>
        {
            var edges = Enumerable.Range(0, n - 1).Reverse()
                .Select(i => new DirectedWeightedEdge(i, i + 1, 1)).ToArray();
            BellmanFordResult? result = null;
            return new(() => result = ShortestPathAlgorithms.BellmanFord(n, edges, 0),
                () => result is not null && !result.HasNegativeCycle && result.Distances[n - 1] == n - 1);
        }),
        new("M29", "FloydWarshall on n-vertex chain", IdentitySizes, n =>
        {
            var edges = Enumerable.Range(0, n - 1).Select(i => new DirectedEdge(i, i + 1, 1)).ToArray();
            FloydWarshallResult? result = null;
            return new(() => result = AllPairsAlgorithms.FloydWarshall(n, edges),
                () => result is not null && !result.HasNegativeCycle && result.Distances[0, n - 1] == n - 1);
        }),
        new("M30", "Dinic.MaxFlow on n-vertex unit-capacity chain", IdentitySizes, n =>
        {
            var solver = new DinicSolver(n);
            for (int i = 0; i < n - 1; i++) solver.AddEdge(i, i + 1, 1);
            long flow = -1;
            return new(() => flow = solver.MaxFlow(0, n - 1), () => flow == 1);
        }),
        new("M31", "StringMatcher.KmpSearch (n-character text)", IdentitySizes, n =>
        {
            string pattern = new string('a', n / 2) + "b";
            string text = new string('a', n - pattern.Length) + pattern;
            List<int>? matches = null;
            int start = n - pattern.Length;
            return new(() => matches = StringMatcher.KmpSearch(text.AsSpan(), pattern.AsSpan()),
                () => matches is not null && matches.Count == 1 && matches[0] == start);
        }),
        new("M32", "AhoCorasick Build + FindAllMatches over n patterns", IdentitySizes, n =>
        {
            string[] patterns = Enumerable.Range(0, n).Select(i => $"p{i:D6}").ToArray();
            string text = string.Join("|", patterns);
            List<PatternMatch>? matches = null;
            return new(() =>
            {
                var automaton = AhoCorasickAutomaton.Build(patterns);
                matches = automaton.FindAllMatches(text);
            }, () => matches is not null && matches.Count == n);
        }),
        new("M33", "GeometryAlgorithms.ClosestPairDistanceSquared", IdentitySizes, n =>
        {
            Point2D[] points = Enumerable.Range(0, n).Select(i => new Point2D(i, (long)i * i)).ToArray();
            Int128 distance = 0;
            return new(() => distance = GeometryAlgorithms.ClosestPairDistanceSquared(points),
                () => distance == 2);
        }),
        new("M34", "BloomFilter Add + MightContain for n inserted keys", IdentitySizes, n =>
        {
            var filter = new BloomFilter(n, 0.01);
            string[] keys = Enumerable.Range(0, n).Select(i => $"item-{i:D6}").ToArray();
            bool allFound = false;
            return new(() =>
            {
                foreach (string key in keys) filter.Add(key);
                allFound = keys.All(filter.MightContain);
            }, () => allFound);
        }),
        new("M35", "ConsistentHashRing.AddNode n physical nodes", IdentitySizes, n =>
        {
            var ring = new ConsistentHashRing(virtualNodesPerPhysical: 4);
            return new(() =>
            {
                for (int i = 0; i < n; i++) ring.AddNode($"node-{i:D6}");
            }, () => ring.PhysicalNodeCount == n && !string.IsNullOrEmpty(ring.GetNode("benchmark-key")));
        }),
        new("M36", "PersistentSegmentTree.Update n path-copied versions", IdentitySizes, n =>
        {
            long[] values = Enumerable.Repeat(1L, n).ToArray();
            var tree = new PersistentSegmentTree(values);
            int version = 0;
            return new(() =>
            {
                for (int i = 0; i < n; i++) version = tree.Update(version, i, 2);
            }, () => tree.VersionCount == n + 1 && tree.RangeSum(0, 0, n - 1) == n &&
                     tree.RangeSum(n, 0, n - 1) == 2L * n);
        }),
        new("M37", "PolynomialVerifiers.VerifyHamiltonianCycle", IdentitySizes, n =>
        {
            var edges = Enumerable.Range(0, n).Select(i => (i, (i + 1) % n)).ToArray();
            int[] cycle = Enumerable.Range(0, n).ToArray();
            bool valid = false;
            return new(() => valid = PolynomialVerifiers.VerifyHamiltonianCycle(n, edges, cycle), () => valid);
        }),
        new("M38", "PolynomialReductions.ReduceThreeSatToClique", IdentitySizes, n =>
        {
            var clauses = Enumerable.Range(0, n).Select(i =>
                new[] { i + 1, (i + 1) % n + 1, (i + 2) % n + 1 }).ToArray();
            var instance = new ThreeSatInstance(n, clauses);
            GraphReductionResult? result = null;
            return new(() => result = PolynomialReductions.ReduceThreeSatToClique(instance),
                () => result is not null && result.VertexCount == 3 * n && result.TargetK == n);
        }),
        new("M39", "ApproximationAlgorithms.VertexCover2Approx on n-vertex path", IdentitySizes, n =>
        {
            var edges = Enumerable.Range(0, n - 1).Select(i => (i, i + 1)).ToArray();
            HashSet<int>? cover = null;
            return new(() => cover = ApproximationAlgorithms.VertexCover2Approx(n, edges),
                () => cover is not null && edges.All(edge => cover.Contains(edge.Item1) || cover.Contains(edge.Item2)));
        }),
        new("M40", "RandomizedOnlineAlgorithms.LruPagingMisses n requests", IdentitySizes, n =>
        {
            int[] requests = Enumerable.Range(0, n).Select(i => i % 24).ToArray();
            int misses = -1;
            return new(() => misses = RandomizedOnlineAlgorithms.LruPagingMisses(8, requests),
                () => misses == n);
        }),
        new("M41", "ParallelAlgorithms.ParallelMergeSort n integers", IdentitySizes, n =>
        {
            int[] values = Descending(n);
            int[] expected = Enumerable.Range(0, n).ToArray();
            return new(() => ParallelAlgorithms.ParallelMergeSort(values, sequentialThreshold: 16),
                () => values.SequenceEqual(expected));
        }),
        new("M42", "DotNetPerfKernels.DotProductSimd n doubles", IdentitySizes, n =>
        {
            double[] a = Enumerable.Range(0, n).Select(i => (i % 19) * 0.25).ToArray();
            double[] b = Enumerable.Range(0, n).Select(i => (i % 11) * 0.5).ToArray();
            double expected = DotNetPerfKernels.DotProductScalar(a, b);
            double actual = double.NaN;
            return new(() => actual = DotNetPerfKernels.DotProductSimd(a, b),
                () => Math.Abs(actual - expected) <= Math.Max(1, Math.Abs(expected)) * 1e-10);
        }),
    ];
}

static int[] IdentitySizes(int[] sizes) => sizes;

static int[] Descending(int n) => Enumerable.Range(0, n).Select(i => n - i - 1).ToArray();

static int[] DeterministicInts(int n)
{
    var random = new Random(5721);
    return Enumerable.Range(0, n).Select(_ => random.Next(int.MinValue, int.MaxValue)).ToArray();
}

static int[] Permutation(int n) => Enumerable.Range(0, n).Select(i => (int)((long)i * 37 % n)).ToArray();

static int CompareInt(int left, int right) => left.CompareTo(right);

static long BruteHistogram(int[] heights)
{
    long best = 0;
    for (int left = 0; left < heights.Length; left++)
    {
        int min = int.MaxValue;
        for (int right = left; right < heights.Length; right++)
        {
            min = Math.Min(min, heights[right]);
            best = Math.Max(best, (long)min * (right - left + 1));
        }
    }
    return best;
}

static int ReferenceEditDistance(string left, string right)
{
    var dp = new int[left.Length + 1, right.Length + 1];
    for (int i = 0; i <= left.Length; i++) dp[i, 0] = i;
    for (int j = 0; j <= right.Length; j++) dp[0, j] = j;
    for (int i = 1; i <= left.Length; i++)
        for (int j = 1; j <= right.Length; j++)
            dp[i, j] = Math.Min(
                Math.Min(dp[i - 1, j] + 1, dp[i, j - 1] + 1),
                dp[i - 1, j - 1] + (left[i - 1] == right[j - 1] ? 0 : 1));
    return dp[left.Length, right.Length];
}

record Workload(Action Run, Func<bool> Validate);
record BenchmarkSpec(string ModuleId, string Operation, Func<int[], int[]> Sizes, Func<int, Workload> Prepare)
{
    public bool ReuseWorkload => ModuleId is
        "M01" or "M03" or "M04" or "M06" or "M12" or "M19" or "M20" or "M21" or
        "M22" or "M23" or "M24" or "M25" or "M26" or "M28" or "M29" or "M31" or
        "M32" or "M33" or "M37" or "M38" or "M39" or "M40" or "M42";
}
record Measurement(int N, double[] SamplesMs, double MeanMs, double? DoublingRatio);
record ModuleResult(string ModuleId, string Operation, List<Measurement> Measurements);
record BenchmarkReport(string Track, DateTimeOffset GeneratedAt, List<ModuleResult> Results);
