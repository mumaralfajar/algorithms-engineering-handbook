namespace HashTableLab;

/// <summary>
/// Hash Table berbasis Separate Chaining dengan Universal Hashing dan resize saat alpha > 0.75.
/// </summary>
public sealed class ChainingHashTable<TValue>
{
    private sealed class Entry(int key, TValue value, Entry? next)
    {
        public int Key { get; } = key;
        public TValue Value { get; set; } = value;
        public Entry? Next { get; set; } = next;
    }

    private Entry?[] _buckets;
    private UniversalHasher _hasher;

    public int Count { get; private set; }
    public int Capacity => _buckets.Length;

    public ChainingHashTable(int initialCapacity = 16, int seed = 205)
    {
        _buckets = new Entry?[Math.Max(8, initialCapacity)];
        _hasher = new UniversalHasher(seed);
    }

    public void Put(int key, TValue value)
    {
        if ((Count + 1) * 4 > _buckets.Length * 3)
        {
            Resize(_buckets.Length * 2);
        }
        int idx = _hasher.HashInt(key, _buckets.Length);
        for (var curr = _buckets[idx]; curr is not null; curr = curr.Next)
        {
            if (curr.Key == key) { curr.Value = value; return; }
        }
        _buckets[idx] = new Entry(key, value, _buckets[idx]);
        Count++;
    }

    public bool TryGet(int key, out TValue value)
    {
        int idx = _hasher.HashInt(key, _buckets.Length);
        for (var curr = _buckets[idx]; curr is not null; curr = curr.Next)
        {
            if (curr.Key == key) { value = curr.Value; return true; }
        }
        value = default!;
        return false;
    }

    public bool Remove(int key)
    {
        int idx = _hasher.HashInt(key, _buckets.Length);
        Entry? prev = null;
        for (var curr = _buckets[idx]; curr is not null; prev = curr, curr = curr.Next)
        {
            if (curr.Key == key)
            {
                if (prev is null) _buckets[idx] = curr.Next;
                else prev.Next = curr.Next;
                Count--;
                return true;
            }
        }
        return false;
    }

    public void AssertInvariants()
    {
        int total = 0;
        for (int i = 0; i < _buckets.Length; i++)
        {
            var seen = new HashSet<int>();
            for (var curr = _buckets[i]; curr is not null; curr = curr.Next)
            {
                if (_hasher.HashInt(curr.Key, _buckets.Length) != i)
                    throw new InvalidOperationException("Entri berada di bucket yang salah.");
                if (!seen.Add(curr.Key))
                    throw new InvalidOperationException("Kunci duplikat dalam bucket.");
                total++;
            }
        }
        if (total != Count)
            throw new InvalidOperationException($"Total entri {total} != Count {Count}.");
    }

    private void Resize(int newCap)
    {
        var old = _buckets;
        _buckets = new Entry?[newCap];
        for (int i = 0; i < old.Length; i++)
        {
            var curr = old[i];
            while (curr is not null)
            {
                var next = curr.Next;
                int idx = _hasher.HashInt(curr.Key, newCap);
                curr.Next = _buckets[idx];
                _buckets[idx] = curr;
                curr = next;
            }
        }
    }
}
