using System.Text;

namespace DistributedStructuresLab;

internal static class RingHash64
{
    public static ulong Hash(string text)
    {
        byte[] bytes = Encoding.UTF8.GetBytes(text);
        ulong h = 14695981039346656037UL;
        foreach (byte b in bytes)
        {
            h ^= b;
            h *= 1099511628211UL;
        }
        h += 0x9E3779B97F4A7C15UL;
        h = (h ^ (h >> 30)) * 0xBF58476D1CE4E5B9UL;
        h = (h ^ (h >> 27)) * 0x94D049BB133111EBUL;
        return h ^ (h >> 31);
    }
}

/// <summary>
/// Consistent Hashing Ring dengan Virtual Nodes dan Binary Search O(log(N * R)).
/// </summary>
public sealed class ConsistentHashRing
{
    private readonly int _virtualNodes;
    private readonly HashSet<string> _physicalNodes = new(StringComparer.Ordinal);
    private (ulong Hash, string Node)[] _ring = [];

    public int PhysicalNodeCount => _physicalNodes.Count;
    public int VirtualSlotCount => _ring.Length;

    public ConsistentHashRing(int virtualNodesPerPhysical = 128)
    {
        if (virtualNodesPerPhysical <= 0)
            throw new ArgumentOutOfRangeException(nameof(virtualNodesPerPhysical));
        _virtualNodes = virtualNodesPerPhysical;
    }

    public void AddNode(string nodeId)
    {
        if (!_physicalNodes.Add(nodeId)) return;
        RebuildRing();
    }

    public void RemoveNode(string nodeId)
    {
        if (!_physicalNodes.Remove(nodeId)) return;
        RebuildRing();
    }

    public string GetNode(string key)
    {
        if (_ring.Length == 0)
            throw new InvalidOperationException("Hash ring kosong.");

        ulong h = RingHash64.Hash(key);
        int lo = 0;
        int hi = _ring.Length;
        while (lo < hi)
        {
            int mid = lo + ((hi - lo) >> 1);
            if (_ring[mid].Hash < h) lo = mid + 1;
            else hi = mid;
        }
        int idx = lo == _ring.Length ? 0 : lo;
        return _ring[idx].Node;
    }

    private void RebuildRing()
    {
        var list = new List<(ulong Hash, string Node)>(_physicalNodes.Count * _virtualNodes);
        foreach (string node in _physicalNodes)
        {
            for (int v = 0; v < _virtualNodes; v++)
            {
                list.Add((RingHash64.Hash($"{node}#vnode-{v}"), node));
            }
        }
        list.Sort((a, b) => a.Hash != b.Hash
            ? a.Hash.CompareTo(b.Hash)
            : string.CompareOrdinal(a.Node, b.Node));
        _ring = [.. list];
    }
}

internal sealed class SstBloomFilter
{
    private readonly ulong[] _bits;
    private readonly int _bitCount;
    private readonly int _hashCount;

    public SstBloomFilter(int expectedItems, double fpr = 0.01)
    {
        double ln2 = Math.Log(2.0);
        int m = Math.Max(64, (int)Math.Ceiling(-Math.Max(1, expectedItems) * Math.Log(fpr) / (ln2 * ln2)));
        _bitCount = m;
        _hashCount = Math.Max(1, (int)Math.Round((double)m / Math.Max(1, expectedItems) * ln2));
        _bits = new ulong[(m + 63) / 64];
    }

    public void Add(string key)
    {
        ulong h1 = RingHash64.Hash(key);
        ulong h2 = RingHash64.Hash($"s2:{key}") | 1UL;
        for (int i = 0; i < _hashCount; i++)
        {
            int bit = (int)((h1 + (ulong)i * h2) % (ulong)_bitCount);
            _bits[bit >> 6] |= 1UL << (bit & 63);
        }
    }

    public bool MightContain(string key)
    {
        ulong h1 = RingHash64.Hash(key);
        ulong h2 = RingHash64.Hash($"s2:{key}") | 1UL;
        for (int i = 0; i < _hashCount; i++)
        {
            int bit = (int)((h1 + (ulong)i * h2) % (ulong)_bitCount);
            if ((_bits[bit >> 6] & (1UL << (bit & 63))) == 0) return false;
        }
        return true;
    }
}

public sealed class ImmutableSstRun
{
    private readonly string[] _keys;
    private readonly string?[] _values; // null = tombstone
    private readonly SstBloomFilter _bloom;

    public int Count => _keys.Length;

    internal ImmutableSstRun(IReadOnlyList<KeyValuePair<string, string?>> sortedEntries)
    {
        _keys = new string[sortedEntries.Count];
        _values = new string?[sortedEntries.Count];
        _bloom = new SstBloomFilter(sortedEntries.Count);

        for (int i = 0; i < sortedEntries.Count; i++)
        {
            _keys[i] = sortedEntries[i].Key;
            _values[i] = sortedEntries[i].Value;
            _bloom.Add(sortedEntries[i].Key);
        }
    }

    public bool MayContain(string key) => _bloom.MightContain(key);

    public bool TryGetExact(string key, out string? value)
    {
        int idx = Array.BinarySearch(_keys, key, StringComparer.Ordinal);
        if (idx >= 0)
        {
            value = _values[idx];
            return true;
        }
        value = null;
        return false;
    }
}

/// <summary>
/// Mini LSM-Tree: MemTable terurut -> flush ke ImmutableSstRun ber-Bloom Filter.
/// Melacak BloomFilterSkips vs SstScans untuk mengukur penghematan I/O.
/// </summary>
public sealed class MiniLsmWithBloom
{
    private readonly SortedDictionary<string, string?> _memTable = new(StringComparer.Ordinal);
    private readonly List<ImmutableSstRun> _runs = [];
    private readonly int _flushThreshold;

    public int RunCount => _runs.Count;
    public int BloomFilterSkips { get; private set; }
    public int SstScans { get; private set; }

    public MiniLsmWithBloom(int flushThreshold = 16)
    {
        if (flushThreshold < 2) throw new ArgumentOutOfRangeException(nameof(flushThreshold));
        _flushThreshold = flushThreshold;
    }

    public void Put(string key, string value)
    {
        _memTable[key] = value;
        if (_memTable.Count >= _flushThreshold) Flush();
    }

    public void Delete(string key)
    {
        _memTable[key] = null;
        if (_memTable.Count >= _flushThreshold) Flush();
    }

    public void Flush()
    {
        if (_memTable.Count == 0) return;
        _runs.Add(new ImmutableSstRun([.. _memTable]));
        _memTable.Clear();
    }

    public bool TryGet(string key, out string? value)
    {
        if (_memTable.TryGetValue(key, out string? memVal))
        {
            value = memVal;
            return memVal is not null;
        }

        for (int i = _runs.Count - 1; i >= 0; i--)
        {
            var run = _runs[i];
            if (!run.MayContain(key))
            {
                BloomFilterSkips++;
                continue;
            }
            SstScans++;
            if (run.TryGetExact(key, out string? found))
            {
                value = found;
                return found is not null;
            }
        }

        value = null;
        return false;
    }
}
