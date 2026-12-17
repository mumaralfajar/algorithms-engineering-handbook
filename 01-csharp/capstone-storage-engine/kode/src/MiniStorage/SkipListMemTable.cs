namespace MiniStorage;

public readonly record struct MemTableEntry(byte[]? Value, bool IsTombstone);

/// <summary>
/// MemTable terurut berbasis SkipList probabilistik dengan PRNG deterministik.
/// Menyimpan pembaruan terbaru dan penanda tombstone secara terurut ordinal.
/// </summary>
public sealed class SkipListMemTable
{
    private sealed class Node
    {
        public readonly string Key;
        public MemTableEntry Entry;
        public readonly Node?[] Forward;

        public Node(string key, MemTableEntry entry, int level)
        {
            Key = key;
            Entry = entry;
            Forward = new Node?[level + 1];
        }
    }

    private const int MaxLevel = 16;
    private readonly Node _head = new(string.Empty, default, MaxLevel);
    private int _level;
    private uint _rngState;

    public int Count { get; private set; }

    public SkipListMemTable(uint seed = 0x9E37_79B9)
    {
        _rngState = seed;
    }

    public void Put(string key, byte[] value)
    {
        ArgumentNullException.ThrowIfNull(key);
        ArgumentNullException.ThrowIfNull(value);
        Upsert(key, new MemTableEntry(value.ToArray(), IsTombstone: false));
    }

    public void Delete(string key)
    {
        ArgumentNullException.ThrowIfNull(key);
        Upsert(key, new MemTableEntry(null, IsTombstone: true));
    }

    public bool TryGet(string key, out MemTableEntry entry)
    {
        var curr = _head;
        for (int lvl = _level; lvl >= 0; lvl--)
        {
            while (curr.Forward[lvl] is not null &&
                   string.CompareOrdinal(curr.Forward[lvl]!.Key, key) < 0)
            {
                curr = curr.Forward[lvl]!;
            }
        }
        var candidate = curr.Forward[0];
        if (candidate is not null && string.CompareOrdinal(candidate.Key, key) == 0)
        {
            entry = candidate.Entry;
            return true;
        }
        entry = default;
        return false;
    }

    public List<KeyValuePair<string, MemTableEntry>> RangeScan(string startKey, string endKey)
    {
        var result = new List<KeyValuePair<string, MemTableEntry>>();
        if (string.CompareOrdinal(startKey, endKey) > 0) return result;

        var curr = _head;
        for (int lvl = _level; lvl >= 0; lvl--)
        {
            while (curr.Forward[lvl] is not null &&
                   string.CompareOrdinal(curr.Forward[lvl]!.Key, startKey) < 0)
            {
                curr = curr.Forward[lvl]!;
            }
        }
        var node = curr.Forward[0];
        while (node is not null && string.CompareOrdinal(node.Key, endKey) <= 0)
        {
            result.Add(new KeyValuePair<string, MemTableEntry>(node.Key, node.Entry));
            node = node.Forward[0];
        }
        return result;
    }

    public List<KeyValuePair<string, MemTableEntry>> DrainAll()
    {
        var all = new List<KeyValuePair<string, MemTableEntry>>(Count);
        var node = _head.Forward[0];
        while (node is not null)
        {
            all.Add(new KeyValuePair<string, MemTableEntry>(node.Key, node.Entry));
            node = node.Forward[0];
        }
        for (int i = 0; i <= MaxLevel; i++) _head.Forward[i] = null;
        _level = 0;
        Count = 0;
        return all;
    }

    public void AssertInvariants()
    {
        int seen = 0;
        string? prev = null;
        var curr = _head.Forward[0];
        while (curr is not null)
        {
            if (prev is not null && string.CompareOrdinal(prev, curr.Key) >= 0)
                throw new InvalidOperationException("SkipListMemTable tidak terurut ketat");
            prev = curr.Key;
            curr = curr.Forward[0];
            seen++;
        }
        if (seen != Count)
            throw new InvalidOperationException($"SkipListMemTable Count mismatch: {seen} != {Count}");
    }

    private void Upsert(string key, MemTableEntry entry)
    {
        var update = new Node[MaxLevel + 1];
        var curr = _head;
        for (int lvl = _level; lvl >= 0; lvl--)
        {
            while (curr.Forward[lvl] is not null &&
                   string.CompareOrdinal(curr.Forward[lvl]!.Key, key) < 0)
            {
                curr = curr.Forward[lvl]!;
            }
            update[lvl] = curr;
        }

        var existing = curr.Forward[0];
        if (existing is not null && string.CompareOrdinal(existing.Key, key) == 0)
        {
            existing.Entry = entry;
            return;
        }

        int newLvl = RandomLevel();
        if (newLvl > _level)
        {
            for (int lvl = _level + 1; lvl <= newLvl; lvl++)
            {
                update[lvl] = _head;
            }
            _level = newLvl;
        }

        var node = new Node(key, entry, newLvl);
        for (int lvl = 0; lvl <= newLvl; lvl++)
        {
            node.Forward[lvl] = update[lvl].Forward[lvl];
            update[lvl].Forward[lvl] = node;
        }
        Count++;
    }

    private int RandomLevel()
    {
        int lvl = 0;
        while (lvl < MaxLevel && NextBit() == 1) lvl++;
        return lvl;
    }

    private uint NextBit()
    {
        _rngState = _rngState * 1664525u + 1013904223u;
        return (_rngState >> 31) & 1u;
    }
}
