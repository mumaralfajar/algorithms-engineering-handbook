namespace HashTableLab;

/// <summary>
/// Open Addressing Hash Table dengan Robin Hood probing (mengurangi variansi DIB)
/// serta backward-shift deletion sehingga bebas tombstone leak.
/// </summary>
public sealed class RobinHoodHashTable<TValue>
{
    private struct Slot
    {
        public bool Occupied;
        public int Key;
        public TValue Value;
        public int Dib; // Distance from Initial Bucket
    }

    private Slot[] _slots;
    private readonly UniversalHasher _hasher;

    public int Count { get; private set; }
    public int Capacity => _slots.Length;

    public RobinHoodHashTable(int initialCapacity = 16, int seed = 307)
    {
        _slots = new Slot[Math.Max(8, initialCapacity)];
        _hasher = new UniversalHasher(seed);
    }

    public int MaxProbeDistance()
    {
        int max = 0;
        for (int i = 0; i < _slots.Length; i++)
        {
            if (_slots[i].Occupied && _slots[i].Dib > max) max = _slots[i].Dib;
        }
        return max;
    }

    public void Put(int key, TValue value)
    {
        if ((Count + 1) * 4 > _slots.Length * 3)
        {
            Resize(_slots.Length * 2);
        }
        InsertInternal(key, value);
    }

    private void InsertInternal(int key, TValue value)
    {
        int cap = _slots.Length;
        int idx = _hasher.HashInt(key, cap);
        int dib = 0;

        while (true)
        {
            if (!_slots[idx].Occupied)
            {
                _slots[idx] = new Slot { Occupied = true, Key = key, Value = value, Dib = dib };
                Count++;
                return;
            }
            if (_slots[idx].Key == key)
            {
                _slots[idx].Value = value;
                return;
            }
            if (_slots[idx].Dib < dib)
            {
                // Robin Hood swap: yang "lebih miskin" (DIB lebih besar) mengambil slot
                (key, _slots[idx].Key) = (_slots[idx].Key, key);
                (value, _slots[idx].Value) = (_slots[idx].Value, value);
                (dib, _slots[idx].Dib) = (_slots[idx].Dib, dib);
            }
            idx = (idx + 1) % cap;
            dib++;
        }
    }

    public bool TryGet(int key, out TValue value)
    {
        int cap = _slots.Length;
        int idx = _hasher.HashInt(key, cap);
        int dib = 0;

        while (_slots[idx].Occupied && _slots[idx].Dib >= dib)
        {
            if (_slots[idx].Key == key)
            {
                value = _slots[idx].Value;
                return true;
            }
            idx = (idx + 1) % cap;
            dib++;
        }
        value = default!;
        return false;
    }

    public bool Remove(int key)
    {
        int cap = _slots.Length;
        int idx = _hasher.HashInt(key, cap);
        int dib = 0;

        while (_slots[idx].Occupied && _slots[idx].Dib >= dib)
        {
            if (_slots[idx].Key == key)
            {
                // Backward-shift deletion untuk menutup celah tanpa tombstone
                int curr = idx;
                while (true)
                {
                    int next = (curr + 1) % cap;
                    if (!_slots[next].Occupied || _slots[next].Dib == 0)
                    {
                        _slots[curr] = default;
                        break;
                    }
                    _slots[curr] = _slots[next];
                    _slots[curr].Dib--;
                    curr = next;
                }
                Count--;
                return true;
            }
            idx = (idx + 1) % cap;
            dib++;
        }
        return false;
    }

    public void AssertInvariants()
    {
        int count = 0;
        var keys = new HashSet<int>();
        for (int i = 0; i < _slots.Length; i++)
        {
            if (!_slots[i].Occupied) continue;
            if (!keys.Add(_slots[i].Key))
                throw new InvalidOperationException("Kunci duplikat di RobinHoodHashTable.");
            int home = _hasher.HashInt(_slots[i].Key, _slots.Length);
            int actualDib = (i - home + _slots.Length) % _slots.Length;
            if (actualDib != _slots[i].Dib)
                throw new InvalidOperationException($"DIB tidak konsisten pada slot {i}: {actualDib} vs {_slots[i].Dib}.");
            count++;
        }
        if (count != Count)
            throw new InvalidOperationException($"Count slot {count} != Count {Count}.");
    }

    private void Resize(int newCap)
    {
        var old = _slots;
        _slots = new Slot[newCap];
        Count = 0;
        for (int i = 0; i < old.Length; i++)
        {
            if (old[i].Occupied)
            {
                InsertInternal(old[i].Key, old[i].Value);
            }
        }
    }
}
