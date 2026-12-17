namespace MiniStorage;

/// <summary>
/// Milestone M1 Engine: menggabungkan Write-Ahead Log (durability) dan LRU Buffer Pool O(1)
/// di atas backing dictionary store.
/// </summary>
public sealed class MiniStorageEngineM1 : IDisposable
{
    private readonly WriteAheadLog _wal;
    private readonly LruBufferPool<string, byte[]> _cache;
    private readonly Dictionary<string, byte[]> _backingStore = new(StringComparer.Ordinal);

    public MiniStorageEngineM1(string walPath, int cacheCapacity = 64)
    {
        _wal = new WriteAheadLog(walPath);
        _cache = new LruBufferPool<string, byte[]>(cacheCapacity);
        RecoverFromWal();
    }

    private void RecoverFromWal()
    {
        foreach (var rec in _wal.Recover(truncateCorruptTail: true))
        {
            if (rec.Operation == WalOperation.Put)
            {
                _backingStore[rec.Key] = rec.Value;
            }
            else if (rec.Operation == WalOperation.Delete)
            {
                _backingStore.Remove(rec.Key);
            }
        }
    }

    public void Put(string key, byte[] value)
    {
        _wal.Append(WalOperation.Put, key, value);
        byte[] copy = value.ToArray();
        _backingStore[key] = copy;
        _cache.Put(key, copy);
    }

    public bool TryGet(string key, out byte[] value)
    {
        if (_cache.TryGet(key, out var cached))
        {
            value = cached.ToArray();
            return true;
        }
        if (_backingStore.TryGetValue(key, out var stored))
        {
            _cache.Put(key, stored);
            value = stored.ToArray();
            return true;
        }
        value = [];
        return false;
    }

    public bool Delete(string key)
    {
        _wal.Append(WalOperation.Delete, key, ReadOnlySpan<byte>.Empty);
        _cache.Remove(key);
        return _backingStore.Remove(key);
    }

    public void AssertInvariants() => _cache.AssertInvariants();

    public void Dispose() => _wal.Dispose();
}
