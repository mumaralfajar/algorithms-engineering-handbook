namespace DynamicArrayLab;

/// <summary>
/// Dynamic array generik dengan doubling (2x) dan quarter-shrinking (0.5x saat Count <= Capacity / 4)
/// untuk menjamin O(1) amortized per operasi Push dan PopBack.
/// </summary>
public sealed class DynamicArray<T>
{
    private const int MinCapacity = 4;
    private T[] _buffer;

    public int Count { get; private set; }
    public int Capacity => _buffer.Length;
    public long TotalElementCopies { get; private set; }
    public long ResizeCount { get; private set; }

    public DynamicArray(int initialCapacity = MinCapacity)
    {
        if (initialCapacity < MinCapacity)
        {
            initialCapacity = MinCapacity;
        }
        _buffer = new T[initialCapacity];
    }

    public T this[int index]
    {
        get
        {
            if ((uint)index >= (uint)Count) throw new ArgumentOutOfRangeException(nameof(index));
            return _buffer[index];
        }
        set
        {
            if ((uint)index >= (uint)Count) throw new ArgumentOutOfRangeException(nameof(index));
            _buffer[index] = value;
        }
    }

    public void PushBack(T item)
    {
        if (Count == _buffer.Length)
        {
            Resize(_buffer.Length * 2);
        }
        _buffer[Count++] = item;
    }

    public T PopBack()
    {
        if (Count == 0) throw new InvalidOperationException("Array kosong.");
        T item = _buffer[--Count];
        _buffer[Count] = default!;

        if (Count <= _buffer.Length / 4 && _buffer.Length > MinCapacity)
        {
            int nextCap = Math.Max(MinCapacity, _buffer.Length / 2);
            Resize(nextCap);
        }
        return item;
    }

    public void InsertAt(int index, T item)
    {
        if ((uint)index > (uint)Count) throw new ArgumentOutOfRangeException(nameof(index));
        if (Count == _buffer.Length)
        {
            Resize(_buffer.Length * 2);
        }
        if (index < Count)
        {
            Array.Copy(_buffer, index, _buffer, index + 1, Count - index);
            TotalElementCopies += Count - index;
        }
        _buffer[index] = item;
        Count++;
    }

    public T RemoveAt(int index)
    {
        if ((uint)index >= (uint)Count) throw new ArgumentOutOfRangeException(nameof(index));
        T removed = _buffer[index];
        int tail = Count - index - 1;
        if (tail > 0)
        {
            Array.Copy(_buffer, index + 1, _buffer, index, tail);
            TotalElementCopies += tail;
        }
        _buffer[--Count] = default!;
        if (Count <= _buffer.Length / 4 && _buffer.Length > MinCapacity)
        {
            Resize(Math.Max(MinCapacity, _buffer.Length / 2));
        }
        return removed;
    }

    public void TrimExcess()
    {
        int target = Math.Max(MinCapacity, Count);
        if (target < _buffer.Length)
        {
            Resize(target);
        }
    }

    public void AssertInvariants()
    {
        if (Capacity < MinCapacity)
            throw new InvalidOperationException($"Invariant gagal: Capacity {Capacity} < {MinCapacity}.");
        if (Count < 0 || Count > Capacity)
            throw new InvalidOperationException($"Invariant gagal: Count {Count} di luar [0, {Capacity}].");
        if (Capacity > MinCapacity && Count * 4 < Capacity - 3)
            throw new InvalidOperationException($"Invariant gagal: tabel terlalu kosong ({Count}/{Capacity}) tanpa shrink.");
    }

    private void Resize(int newCapacity)
    {
        var next = new T[newCapacity];
        if (Count > 0)
        {
            Array.Copy(_buffer, next, Count);
            TotalElementCopies += Count;
        }
        _buffer = next;
        ResizeCount++;
    }
}
