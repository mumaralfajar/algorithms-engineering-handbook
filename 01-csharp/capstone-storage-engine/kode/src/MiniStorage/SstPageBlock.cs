using System.Text;

namespace MiniStorage;

/// <summary>
/// Blok SSTable immutable terurut yang menyimpan payload kontigu di byte[]
/// dengan tabel offset dan pencarian biner O(log N).
/// </summary>
public sealed class SstPageBlock
{
    private readonly string[] _keys;
    private readonly int[] _offsets;
    private readonly int[] _lengths; // -1 menandakan tombstone
    private readonly byte[] _data;

    public long Generation { get; }
    public int EntryCount => _keys.Length;
    public int ByteSize => _data.Length + _offsets.Length * 8;

    private SstPageBlock(long generation, string[] keys, int[] offsets, int[] lengths, byte[] data)
    {
        Generation = generation;
        _keys = keys;
        _offsets = offsets;
        _lengths = lengths;
        _data = data;
    }

    public static SstPageBlock Build(
        long generation,
        IReadOnlyList<KeyValuePair<string, MemTableEntry>> sortedEntries)
    {
        int n = sortedEntries.Count;
        var keys = new string[n];
        var offsets = new int[n];
        var lengths = new int[n];
        int totalBytes = 0;

        for (int i = 0; i < n; i++)
        {
            if (i > 0 && string.CompareOrdinal(sortedEntries[i - 1].Key, sortedEntries[i].Key) >= 0)
                throw new ArgumentException("Entries harus terurut menaik ketat");

            keys[i] = sortedEntries[i].Key;
            var entry = sortedEntries[i].Value;
            if (entry.IsTombstone)
            {
                lengths[i] = -1;
            }
            else
            {
                lengths[i] = entry.Value!.Length;
                totalBytes += lengths[i];
            }
        }

        var data = new byte[totalBytes];
        int cursor = 0;
        for (int i = 0; i < n; i++)
        {
            offsets[i] = cursor;
            if (lengths[i] > 0)
            {
                sortedEntries[i].Value.Value!.CopyTo(data, cursor);
                cursor += lengths[i];
            }
        }

        return new SstPageBlock(generation, keys, offsets, lengths, data);
    }

    public bool TryLookup(string key, out MemTableEntry entry)
    {
        int lo = 0, hi = _keys.Length - 1;
        while (lo <= hi)
        {
            int mid = lo + ((hi - lo) >>> 1);
            int cmp = string.CompareOrdinal(_keys[mid], key);
            if (cmp < 0) lo = mid + 1;
            else if (cmp > 0) hi = mid - 1;
            else
            {
                if (_lengths[mid] == -1)
                {
                    entry = new MemTableEntry(null, IsTombstone: true);
                }
                else
                {
                    var slice = _data.AsSpan(_offsets[mid], _lengths[mid]).ToArray();
                    entry = new MemTableEntry(slice, IsTombstone: false);
                }
                return true;
            }
        }
        entry = default;
        return false;
    }

    public List<KeyValuePair<string, MemTableEntry>> GetAllEntries()
    {
        var list = new List<KeyValuePair<string, MemTableEntry>>(_keys.Length);
        for (int i = 0; i < _keys.Length; i++)
        {
            var entry = _lengths[i] == -1
                ? new MemTableEntry(null, IsTombstone: true)
                : new MemTableEntry(_data.AsSpan(_offsets[i], _lengths[i]).ToArray(), IsTombstone: false);
            list.Add(new KeyValuePair<string, MemTableEntry>(_keys[i], entry));
        }
        return list;
    }

    public void AssertInvariants()
    {
        for (int i = 1; i < _keys.Length; i++)
        {
            if (string.CompareOrdinal(_keys[i - 1], _keys[i]) >= 0)
                throw new InvalidOperationException("SstPageBlock tidak terurut ketat");
        }
        int expectedOffset = 0;
        for (int i = 0; i < _keys.Length; i++)
        {
            if (_offsets[i] != expectedOffset)
                throw new InvalidOperationException("Offset SstPageBlock tidak konsisten");
            if (_lengths[i] > 0) expectedOffset += _lengths[i];
        }
        if (expectedOffset != _data.Length)
            throw new InvalidOperationException("Total panjang data SstPageBlock tidak cocok");
    }
}
