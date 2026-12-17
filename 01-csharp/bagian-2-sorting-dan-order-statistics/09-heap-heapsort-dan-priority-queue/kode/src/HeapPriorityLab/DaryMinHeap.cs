namespace HeapPriorityLab;

/// <summary>
/// d-ary Min-Heap generik (default d = 4 seperti .NET PriorityQueue untuk cache locality L1/L2)
/// lengkap dengan BuildHeap bottom-up O(n).
/// </summary>
public sealed class DaryMinHeap<T> where T : IComparable<T>
{
    private readonly int _d;
    private readonly List<T> _items;

    public int Count => _items.Count;

    public DaryMinHeap(int arity = 4, IEnumerable<T>? initial = null)
    {
        if (arity < 2) throw new ArgumentOutOfRangeException(nameof(arity));
        _d = arity;
        _items = initial is null ? [] : [.. initial];
        if (_items.Count > 1) BuildHeap();
    }

    public void Push(T item)
    {
        _items.Add(item);
        SiftUp(_items.Count - 1);
    }

    public T PeekMin()
    {
        if (_items.Count == 0) throw new InvalidOperationException("Heap kosong.");
        return _items[0];
    }

    public T PopMin()
    {
        if (_items.Count == 0) throw new InvalidOperationException("Heap kosong.");
        T min = _items[0];
        int last = _items.Count - 1;
        _items[0] = _items[last];
        _items.RemoveAt(last);
        if (_items.Count > 0) SiftDown(0);
        return min;
    }

    private void BuildHeap()
    {
        for (int i = (_items.Count - 2) / _d; i >= 0; i--)
        {
            SiftDown(i);
        }
    }

    private void SiftUp(int idx)
    {
        T item = _items[idx];
        while (idx > 0)
        {
            int parent = (idx - 1) / _d;
            if (item.CompareTo(_items[parent]) >= 0) break;
            _items[idx] = _items[parent];
            idx = parent;
        }
        _items[idx] = item;
    }

    private void SiftDown(int idx)
    {
        T item = _items[idx];
        int count = _items.Count;
        while (true)
        {
            int firstChild = _d * idx + 1;
            if (firstChild >= count) break;

            int bestChild = firstChild;
            int lastChild = Math.Min(count, firstChild + _d);
            for (int c = firstChild + 1; c < lastChild; c++)
            {
                if (_items[c].CompareTo(_items[bestChild]) < 0) bestChild = c;
            }

            if (item.CompareTo(_items[bestChild]) <= 0) break;
            _items[idx] = _items[bestChild];
            idx = bestChild;
        }
        _items[idx] = item;
    }

    public void AssertInvariants()
    {
        for (int i = 1; i < _items.Count; i++)
        {
            int parent = (i - 1) / _d;
            if (_items[parent].CompareTo(_items[i]) > 0)
                throw new InvalidOperationException($"Heap invariant dilanggar di indeks {i}.");
        }
    }
}
