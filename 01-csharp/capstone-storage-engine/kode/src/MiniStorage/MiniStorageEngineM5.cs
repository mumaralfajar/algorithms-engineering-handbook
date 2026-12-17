using System.Diagnostics;

namespace MiniStorage;

public sealed record StorageBenchmarkSummary(
    int Operations,
    double ElapsedMs,
    double OpsPerSec,
    int BloomFilterSkips);

/// <summary>
/// Milestone M5 (Final) Engine: memadukan WAL, LockFreeMemTable konkuren,
/// SstPageBlock + SstBloomFilter per blok, LRU cache, CompactionDependencyGraph,
/// dan runner micro-benchmark terintegrasi.
/// </summary>
public sealed class MiniStorageEngineM5 : IDisposable
{
    private readonly WriteAheadLog _wal;
    private readonly LockFreeMemTable _memTable = new();
    private readonly List<(SstPageBlock Block, SstBloomFilter Bloom)> _liveBlocks = [];
    private readonly LruBufferPool<string, byte[]> _cache;
    private readonly CompactionDependencyGraph _depGraph = new();
    private readonly Lock _stateLock = new();
    private readonly int _flushThreshold;
    private long _nextGeneration = 1;
    private int _bloomFilterSkips;
    private int _sstDiskLookups;

    public int MemTableCount => _memTable.Count;
    public int LiveSstBlockCount
    {
        get { lock (_stateLock) return _liveBlocks.Count; }
    }
    public int BloomFilterSkips => Volatile.Read(ref _bloomFilterSkips);
    public int SstDiskLookups => Volatile.Read(ref _sstDiskLookups);

    public MiniStorageEngineM5(
        string walPath,
        int cacheCapacity = 128,
        int memTableFlushThreshold = 32)
    {
        if (memTableFlushThreshold < 2)
            throw new ArgumentOutOfRangeException(nameof(memTableFlushThreshold));
        _wal = new WriteAheadLog(walPath);
        _cache = new LruBufferPool<string, byte[]>(cacheCapacity);
        _flushThreshold = memTableFlushThreshold;
        RecoverFromWal();
    }

    public void Put(string key, byte[] value)
    {
        lock (_stateLock)
        {
            _wal.Append(WalOperation.Put, key, value);
            _cache.Put(key, value.ToArray());
        }
        _memTable.Put(key, value);
        if (_memTable.Count >= _flushThreshold) FlushMemTable();
    }

    public void Delete(string key)
    {
        lock (_stateLock)
        {
            _wal.Append(WalOperation.Delete, key, ReadOnlySpan<byte>.Empty);
            _cache.Remove(key);
        }
        _memTable.Delete(key);
        if (_memTable.Count >= _flushThreshold) FlushMemTable();
    }

    public bool TryGet(string key, out byte[] value)
    {
        lock (_stateLock)
        {
            if (_cache.TryGet(key, out var cached))
            {
                value = cached.ToArray();
                return true;
            }
        }

        if (_memTable.TryGet(key, out var memEntry))
        {
            if (memEntry.IsTombstone)
            {
                value = [];
                return false;
            }
            lock (_stateLock) _cache.Put(key, memEntry.Value!);
            value = memEntry.Value!.ToArray();
            return true;
        }

        lock (_stateLock)
        {
            for (int i = _liveBlocks.Count - 1; i >= 0; i--)
            {
                var (block, bloom) = _liveBlocks[i];
                if (!bloom.MightContain(key))
                {
                    Interlocked.Increment(ref _bloomFilterSkips);
                    continue;
                }
                Interlocked.Increment(ref _sstDiskLookups);
                if (block.TryLookup(key, out var sstEntry))
                {
                    if (sstEntry.IsTombstone)
                    {
                        value = [];
                        return false;
                    }
                    _cache.Put(key, sstEntry.Value!);
                    value = sstEntry.Value!.ToArray();
                    return true;
                }
            }
        }

        value = [];
        return false;
    }

    public void FlushMemTable()
    {
        lock (_stateLock)
        {
            if (_memTable.Count == 0) return;
            var entries = _memTable.DrainSortedSnapshot();
            if (entries.Count == 0) return;

            long gen = _nextGeneration++;
            var block = SstPageBlock.Build(gen, entries);
            var bloom = new SstBloomFilter(entries.Count);
            foreach (var kv in entries) bloom.Add(kv.Key);

            _liveBlocks.Add((block, bloom));
            _depGraph.AddNode(gen);
        }
    }

    public StorageBenchmarkSummary RunMicroBenchmark(int operations)
    {
        if (operations <= 0) throw new ArgumentOutOfRangeException(nameof(operations));
        byte[] payload = "bench-payload-value"u8.ToArray();
        int skipsBefore = BloomFilterSkips;

        var sw = Stopwatch.StartNew();
        for (int i = 0; i < operations; i++)
        {
            Put($"bench:{i:D6}", payload);
        }
        FlushMemTable();
        for (int i = 0; i < operations; i++)
        {
            TryGet($"missing:{i:D6}", out _);
        }
        sw.Stop();

        double elapsedMs = Math.Max(0.001, sw.Elapsed.TotalMilliseconds);
        int totalOps = operations * 2;
        double opsPerSec = totalOps / (elapsedMs / 1000.0);
        return new StorageBenchmarkSummary(
            totalOps,
            elapsedMs,
            opsPerSec,
            BloomFilterSkips - skipsBefore);
    }

    public void AssertInvariants()
    {
        lock (_stateLock)
        {
            _cache.AssertInvariants();
            foreach (var (block, _) in _liveBlocks) block.AssertInvariants();
            if (!_depGraph.TryTopologicalOrder(out _))
                throw new InvalidOperationException("Invariant gagal: dependency graph bersiklus.");
        }
    }

    public void Dispose() => _wal.Dispose();

    private void RecoverFromWal()
    {
        foreach (var rec in _wal.Recover(truncateCorruptTail: true))
        {
            if (rec.Operation == WalOperation.Put) _memTable.Put(rec.Key, rec.Value);
            else if (rec.Operation == WalOperation.Delete) _memTable.Delete(rec.Key);
            if (_memTable.Count >= _flushThreshold) FlushMemTable();
        }
    }
}
