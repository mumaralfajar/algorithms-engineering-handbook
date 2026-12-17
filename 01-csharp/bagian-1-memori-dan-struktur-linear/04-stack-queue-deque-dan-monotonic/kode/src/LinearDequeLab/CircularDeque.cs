namespace LinearDequeLab;

/// <summary>
/// Circular Ring Buffer Deque berkapasitas pangkat dua sehingga modulo wrap-around memakai bitwise AND O(1).
/// </summary>
public sealed class CircularDeque<T>
{
    private T[] _buffer;
    private int _head;
    private int _tail;

    public int Count { get; private set; }
    public int Capacity => _buffer.Length;

    public CircularDeque(int initialPowerOfTwo = 8)
    {
        int cap = 8;
        while (cap < initialPowerOfTwo) cap <<= 1;
        _buffer = new T[cap];
    }

    public void PushFront(T item)
    {
        if (Count == _buffer.Length) Grow();
        _head = (_head - 1) & (_buffer.Length - 1);
        _buffer[_head] = item;
        Count++;
    }

    public void PushBack(T item)
    {
        if (Count == _buffer.Length) Grow();
        _buffer[_tail] = item;
        _tail = (_tail + 1) & (_buffer.Length - 1);
        Count++;
    }

    public T PopFront()
    {
        if (Count == 0) throw new InvalidOperationException("Deque kosong.");
        T val = _buffer[_head];
        _buffer[_head] = default!;
        _head = (_head + 1) & (_buffer.Length - 1);
        Count--;
        return val;
    }

    public T PopBack()
    {
        if (Count == 0) throw new InvalidOperationException("Deque kosong.");
        _tail = (_tail - 1) & (_buffer.Length - 1);
        T val = _buffer[_tail];
        _buffer[_tail] = default!;
        Count--;
        return val;
    }

    public T PeekFront() => Count == 0 ? throw new InvalidOperationException("Deque kosong.") : _buffer[_head];
    public T PeekBack() => Count == 0 ? throw new InvalidOperationException("Deque kosong.") : _buffer[(_tail - 1) & (_buffer.Length - 1)];

    public void AssertInvariants()
    {
        if ((_buffer.Length & (_buffer.Length - 1)) != 0)
            throw new InvalidOperationException("Kapasitas bukan pangkat dua.");
        if (Count < 0 || Count > _buffer.Length)
            throw new InvalidOperationException("Count di luar batas.");
        int expectedTail = (_head + Count) & (_buffer.Length - 1);
        if (_tail != expectedTail)
            throw new InvalidOperationException($"Tail {_tail} tidak konsisten dengan Head {_head} + Count {Count}.");
    }

    private void Grow()
    {
        int newCap = _buffer.Length * 2;
        var next = new T[newCap];
        int firstPart = Math.Min(Count, _buffer.Length - _head);
        Array.Copy(_buffer, _head, next, 0, firstPart);
        if (firstPart < Count)
        {
            Array.Copy(_buffer, 0, next, firstPart, Count - firstPart);
        }
        _buffer = next;
        _head = 0;
        _tail = Count;
    }
}
