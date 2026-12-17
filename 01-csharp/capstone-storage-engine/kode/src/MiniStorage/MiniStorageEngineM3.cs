namespace MiniStorage;

/// <summary>
/// Milestone M3 Engine: WriteAheadLog + SkipListMemTable + immutable SstPageBlock
/// dengan Binary Search offset lookup dan compaction beranggaran I/O.
/// </summary>
public sealed class MiniStorageEngineM3 : IDisposable
{
    private readonly WriteAheadLog _wal;
    private readonly SkipListMemTable _memTable = new();
    private readonly List<SstPageBlock> _sstBlocks = []; // index 0 = tertua, ^1 = terbaru
    private readonly LruBufferPool<string, byte[]> _cache;
    private readonly int _flushThreshold;
    private long _nextGeneration = 1;

    public int MemTableCount => _memTable.Count;
    public int SstBlockCount => _sstBlocks.Count;

    public MiniStorageEngineM3(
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
        for (int i = _sstBlocks.Count - 1; i >= 0; i--)
        {
            if (_sstBlocks[i].TryLookup(key, out var sstEntry))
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
        _sstBlocks.Add(SstPageBlock.Build(_nextGeneration++, drained));
    }

    /// <summary>
    /// Memilih jendela kontigu SSTable terbaik dalam batas ioBudgetBytes
    /// dan menggabungkannya menjadi satu SstPageBlock baru.
    /// Jika jendela mencakup blok tertua (start == 0), tombstone dibuang permanen.
    /// </summary>
    public bool CompactWithinBudget(int ioBudgetBytes)
    {
        if (_sstBlocks.Count < 2) return false;

        int bestStart = -1, bestEnd = -1;
        long bestScore = -1;
        for (int start = 0; start < _sstBlocks.Count; start++)
        {
            int bytes = 0;
            long score = 0;
            for (int end = start; end < _sstBlocks.Count; end++)
            {
                bytes += _sstBlocks[end].ByteSize;
                score += _sstBlocks[end].EntryCount;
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
            foreach (var kv in _sstBlocks[i].GetAllEntries())
            {
                merged[kv.Key] = kv.Value; // generasi lebih baru menimpa yang lebih lama
            }
        }

        var finalEntries = new List<KeyValuePair<string, MemTableEntry>>(merged.Count);
        foreach (var kv in merged)
        {
            if (isBottommost && kv.Value.IsTombstone) continue;
            finalEntries.Add(kv);
        }

        var compacted = SstPageBlock.Build(_nextGeneration++, finalEntries);
        _sstBlocks.RemoveRange(bestStart, bestEnd - bestStart + 1);
        _sstBlocks.Insert(bestStart, compacted);
        return true;
    }

    public void AssertInvariants()
    {
        _cache.AssertInvariants();
        _memTable.AssertInvariants();
        foreach (var block in _sstBlocks) block.AssertInvariants();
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
