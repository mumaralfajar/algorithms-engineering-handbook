using System.Collections.Concurrent;

namespace MiniStorage;

/// <summary>
/// MemTable konkuren berbasis ConcurrentDictionary dengan urutan atomik Interlocked
/// agar aman terhadap operasi Put/Delete/TryGet paralel tanpa coarse lock.
/// </summary>
public sealed class LockFreeMemTable
{
    private readonly record struct SequencedEntry(long Seq, MemTableEntry Entry);

    private readonly ConcurrentDictionary<string, SequencedEntry> _map = new(StringComparer.Ordinal);
    private long _sequence;

    public int Count => _map.Count;

    public void Put(string key, byte[] value)
    {
        byte[] copy = value.ToArray();
        while (true)
        {
            long seq = Interlocked.Increment(ref _sequence);
            var candidate = new SequencedEntry(seq, new MemTableEntry(copy, IsTombstone: false));
            if (!_map.TryGetValue(key, out var existing))
            {
                if (_map.TryAdd(key, candidate)) return;
            }
            else if (seq > existing.Seq && _map.TryUpdate(key, candidate, existing))
            {
                return;
            }
        }
    }

    public void Delete(string key)
    {
        while (true)
        {
            long seq = Interlocked.Increment(ref _sequence);
            var candidate = new SequencedEntry(seq, new MemTableEntry(null, IsTombstone: true));
            if (!_map.TryGetValue(key, out var existing))
            {
                if (_map.TryAdd(key, candidate)) return;
            }
            else if (seq > existing.Seq && _map.TryUpdate(key, candidate, existing))
            {
                return;
            }
        }
    }

    public bool TryGet(string key, out MemTableEntry entry)
    {
        if (_map.TryGetValue(key, out var seqEntry))
        {
            entry = seqEntry.Entry;
            return true;
        }
        entry = default;
        return false;
    }

    public List<KeyValuePair<string, MemTableEntry>> DrainSortedSnapshot()
    {
        var items = new List<KeyValuePair<string, MemTableEntry>>(_map.Count);
        foreach (var kv in _map)
        {
            items.Add(new KeyValuePair<string, MemTableEntry>(kv.Key, kv.Value.Entry));
        }
        _map.Clear();
        items.Sort((a, b) => string.CompareOrdinal(a.Key, b.Key));
        return items;
    }
}
