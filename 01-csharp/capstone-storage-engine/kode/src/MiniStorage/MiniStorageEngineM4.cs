namespace MiniStorage;

/// <summary>
/// Milestone M4 Engine: M3 (WAL + SkipListMemTable + SstPageBlock + LRU Cache + Compaction)
/// ditambah CompactionDependencyGraph untuk snapshot pinning, pencegahan siklus referensi,
/// dan garbage collection blok SSTable yang tidak lagi terjangkau.
/// </summary>
public sealed class MiniStorageEngineM4 : IDisposable
{
    private readonly WriteAheadLog _wal;
    private readonly SkipListMemTable _memTable = new();
    private readonly List<SstPageBlock> _liveBlocks = []; // index 0 = tertua, ^1 = terbaru
    private readonly Dictionary<long, SstPageBlock> _allBlocksByGen = [];
    private readonly LruBufferPool<string, byte[]> _cache;
    private readonly CompactionDependencyGraph _depGraph = new();
    private readonly Dictionary<string, long> _snapshotNodeIds = new(StringComparer.Ordinal);
    private readonly int _flushThreshold;
    private long _nextGeneration = 1;
    private long _nextSnapshotId = -1; // ID negatif khusus node snapshot agar tidak bentrok dengan generation SSTable

    public int MemTableCount => _memTable.Count;
    public int LiveSstBlockCount => _liveBlocks.Count;
    public int RetainedSstBlockCount => _allBlocksByGen.Count;
    public int ActiveSnapshotCount => _snapshotNodeIds.Count;

    public MiniStorageEngineM4(
        string walPath,
        int cacheCapacity = 64,
        int memTableFlushThreshold = 16)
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
        _wal.Append(WalOperation.Put, key, value);
        byte[] copy = value.ToArray();
        _memTable.Put(key, copy);
        _cache.Put(key, copy);
        if (_memTable.Count >= _flushThreshold) FlushMemTable();
    }

    public void Delete(string key)
    {
        _wal.Append(WalOperation.Delete, key, ReadOnlySpan<byte>.Empty);
        _cache.Remove(key);
        _memTable.Delete(key);
        if (_memTable.Count >= _flushThreshold) FlushMemTable();
    }

    public bool TryGet(string key, out byte[] value)
    {
        if (_cache.TryGet(key, out var cached))
        {
            value = cached.ToArray();
            return true;
        }
        if (_memTable.TryGet(key, out var memEntry))
        {
            if (memEntry.IsTombstone)
            {
                value = [];
                return false;
            }
            _cache.Put(key, memEntry.Value!);
            value = memEntry.Value!.ToArray();
            return true;
        }
        for (int i = _liveBlocks.Count - 1; i >= 0; i--)
        {
            if (_liveBlocks[i].TryLookup(key, out var sstEntry))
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
        value = [];
        return false;
    }

    public void FlushMemTable()
    {
        if (_memTable.Count == 0) return;
        var drained = _memTable.DrainAll();
        var block = SstPageBlock.Build(_nextGeneration++, drained);
        _liveBlocks.Add(block);
        _allBlocksByGen[block.Generation] = block;
        _depGraph.AddNode(block.Generation);
    }

    public void CreateSnapshot(string name, string? parentSnapshot = null)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("Nama snapshot wajib diisi.", nameof(name));
        if (_snapshotNodeIds.ContainsKey(name))
            throw new InvalidOperationException($"Snapshot '{name}' sudah ada.");

        long snapId = _nextSnapshotId--;
        _snapshotNodeIds[name] = snapId;
        _depGraph.AddNode(snapId);

        foreach (var block in _liveBlocks)
        {
            _depGraph.TryAddDependencyAcyclic(snapId, block.Generation);
        }

        if (parentSnapshot is not null)
        {
            if (!_snapshotNodeIds.TryGetValue(parentSnapshot, out long parentId))
                throw new KeyNotFoundException($"Parent snapshot '{parentSnapshot}' tidak ditemukan.");
            _depGraph.TryAddDependencyAcyclic(snapId, parentId);
        }
    }

    public bool TryLinkSnapshotDependency(string fromSnapshot, string toSnapshot)
    {
        if (!_snapshotNodeIds.TryGetValue(fromSnapshot, out long fromId))
            throw new KeyNotFoundException($"Snapshot '{fromSnapshot}' tidak ditemukan.");
        if (!_snapshotNodeIds.TryGetValue(toSnapshot, out long toId))
            throw new KeyNotFoundException($"Snapshot '{toSnapshot}' tidak ditemukan.");

        return _depGraph.TryAddDependencyAcyclic(fromId, toId);
    }

    public bool ReleaseSnapshot(string name)
    {
        if (!_snapshotNodeIds.Remove(name, out long snapId))
            return false;
        _depGraph.RemoveNode(snapId);
        return true;
    }

    public bool CompactWithinBudget(int ioBudgetBytes)
    {
        if (_liveBlocks.Count < 2) return false;

        int bestStart = -1, bestEnd = -1;
        long bestScore = -1;
        for (int start = 0; start < _liveBlocks.Count; start++)
        {
            int bytes = 0;
            long score = 0;
            for (int end = start; end < _liveBlocks.Count; end++)
            {
                bytes += _liveBlocks[end].ByteSize;
                score += _liveBlocks[end].EntryCount;
                if (bytes > ioBudgetBytes) break;
                if (end > start && score > bestScore)
                {
                    bestScore = score;
                    bestStart = start;
                    bestEnd = end;
                }
            }
        }

        if (bestStart == -1) return false;

        bool isBottommost = bestStart == 0;
        var merged = new SortedDictionary<string, MemTableEntry>(StringComparer.Ordinal);
        for (int i = bestStart; i <= bestEnd; i++)
        {
            foreach (var kv in _liveBlocks[i].GetAllEntries())
            {
                merged[kv.Key] = kv.Value;
            }
        }

        var finalEntries = new List<KeyValuePair<string, MemTableEntry>>(merged.Count);
        foreach (var kv in merged)
        {
            if (isBottommost && kv.Value.IsTombstone) continue;
            finalEntries.Add(kv);
        }

        var compacted = SstPageBlock.Build(_nextGeneration++, finalEntries);
        _allBlocksByGen[compacted.Generation] = compacted;
        _depGraph.AddNode(compacted.Generation);

        _liveBlocks.RemoveRange(bestStart, bestEnd - bestStart + 1);
        _liveBlocks.Insert(bestStart, compacted);
        return true;
    }

    public IReadOnlyList<long> PlanSafeCompactionOrder()
    {
        if (!_depGraph.TryTopologicalOrder(out var order))
            throw new InvalidOperationException("Graf dependensi mengandung siklus.");

        var liveSet = new HashSet<long>(_liveBlocks.Select(b => b.Generation));
        var result = new List<long>(liveSet.Count);
        foreach (long id in order)
        {
            if (liveSet.Contains(id)) result.Add(id);
        }
        return result;
    }

    /// <summary>
    /// Mengumpulkan blok SSTable lama yang tidak lagi terjangkau dari liveBlocks
    /// maupun snapshot aktif menggunakan BFS reachability pada CompactionDependencyGraph.
    /// </summary>
    public IReadOnlyList<long> CollectUnreferencedBlocks()
    {
        var activeRoots = new HashSet<long>();
        foreach (var block in _liveBlocks) activeRoots.Add(block.Generation);
        foreach (long snapId in _snapshotNodeIds.Values) activeRoots.Add(snapId);

        var unreachable = _depGraph.FindUnreachableNodes(activeRoots);
        var collected = new List<long>();
        foreach (long id in unreachable)
        {
            if (id > 0 && _allBlocksByGen.Remove(id))
            {
                _depGraph.RemoveNode(id);
                collected.Add(id);
            }
        }
        return collected;
    }

    public void AssertInvariants()
    {
        _cache.AssertInvariants();
        _memTable.AssertInvariants();
        foreach (var block in _allBlocksByGen.Values) block.AssertInvariants();
        if (!_depGraph.TryTopologicalOrder(out _))
            throw new InvalidOperationException("Invariant gagal: graf dependensi mengandung siklus.");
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
