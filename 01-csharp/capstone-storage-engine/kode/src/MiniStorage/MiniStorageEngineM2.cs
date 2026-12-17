namespace MiniStorage;

/// <summary>
/// Milestone M2 Engine: WriteAheadLog + SkipListMemTable (auto-flush)
/// + BPlusTreePageIndex (disk-like range scan) + LruBufferPool O(1).
/// </summary>
public sealed class MiniStorageEngineM2 : IDisposable
{
    private readonly WriteAheadLog _wal;
    private readonly SkipListMemTable _memTable;
    private readonly BPlusTreePageIndex _pageIndex;
    private readonly LruBufferPool<string, byte[]> _cache;
    private readonly int _flushThreshold;

    public int MemTableCount => _memTable.Count;
    public int IndexCount => _pageIndex.Count;

    public MiniStorageEngineM2(
        string walPath,
        int cacheCapacity = 64,
        int memTableFlushThreshold = 32,
        int bPlusMinDegree = 3)
    {
        if (memTableFlushThreshold < 2)
            throw new ArgumentOutOfRangeException(nameof(memTableFlushThreshold));
        _wal = new WriteAheadLog(walPath);
        _memTable = new SkipListMemTable();
        _pageIndex = new BPlusTreePageIndex(bPlusMinDegree);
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
        if (_memTable.Count >= _flushThreshold)
        {
            FlushMemTable();
        }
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
        if (_pageIndex.TryGet(key, out var indexed))
        {
            _cache.Put(key, indexed);
            value = indexed.ToArray();
            return true;
        }
        value = [];
        return false;
    }

    public void Delete(string key)
    {
        _wal.Append(WalOperation.Delete, key, ReadOnlySpan<byte>.Empty);
        _cache.Remove(key);
        _memTable.Delete(key);
        if (_memTable.Count >= _flushThreshold)
        {
            FlushMemTable();
        }
    }

    public void FlushMemTable()
    {
        if (_memTable.Count == 0) return;
        foreach (var kv in _memTable.DrainAll())
        {
            if (kv.Value.IsTombstone)
            {
                _pageIndex.Remove(kv.Key);
            }
            else
            {
                _pageIndex.Put(kv.Key, kv.Value.Value!);
            }
        }
    }

    /// <summary>
    /// Menggabungkan hasil RangeScan B+Tree dengan pembaruan dan tombstone terbaru di MemTable.
    /// </summary>
    public List<KeyValuePair<string, byte[]>> RangeScan(string startKey, string endKey)
    {
        var baseSlice = _pageIndex.RangeScan(startKey, endKey);
        var memSlice = _memTable.RangeScan(startKey, endKey);

        var merged = new List<KeyValuePair<string, byte[]>>(baseSlice.Count + memSlice.Count);
        int i = 0, j = 0;

        while (i < baseSlice.Count && j < memSlice.Count)
        {
            int cmp = string.CompareOrdinal(baseSlice[i].Key, memSlice[j].Key);
            if (cmp < 0)
            {
                merged.Add(baseSlice[i++]);
            }
            else if (cmp > 0)
            {
                if (!memSlice[j].Value.IsTombstone)
                {
                    merged.Add(new KeyValuePair<string, byte[]>(memSlice[j].Key, memSlice[j].Value.Value!.ToArray()));
                }
                j++;
            }
            else
            {
                // MemTable menang atas B+Tree; jika tombstone, kunci dibuang
                if (!memSlice[j].Value.IsTombstone)
                {
                    merged.Add(new KeyValuePair<string, byte[]>(memSlice[j].Key, memSlice[j].Value.Value!.ToArray()));
                }
                i++;
                j++;
            }
        }

        while (i < baseSlice.Count) merged.Add(baseSlice[i++]);
        while (j < memSlice.Count)
        {
            if (!memSlice[j].Value.IsTombstone)
            {
                merged.Add(new KeyValuePair<string, byte[]>(memSlice[j].Key, memSlice[j].Value.Value!.ToArray()));
            }
            j++;
        }
        return merged;
    }

    public void AssertInvariants()
    {
        _cache.AssertInvariants();
        _memTable.AssertInvariants();
        _pageIndex.AssertInvariants();
    }

    public void Dispose() => _wal.Dispose();

    private void RecoverFromWal()
    {
        foreach (var rec in _wal.Recover(truncateCorruptTail: true))
        {
            if (rec.Operation == WalOperation.Put)
            {
                _memTable.Put(rec.Key, rec.Value);
            }
            else if (rec.Operation == WalOperation.Delete)
            {
                _memTable.Delete(rec.Key);
            }
        }
        if (_memTable.Count >= _flushThreshold)
        {
            FlushMemTable();
        }
    }
}
