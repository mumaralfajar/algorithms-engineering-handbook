namespace HeapPriorityLab;

/// <summary>
/// Indexed Binary Min-Heap dengan DecreaseKey O(log n) memakai peta posisi (id -> heapIndex).
/// </summary>
public sealed class IndexedMinHeap
{
    private readonly List<(int Id, long Priority)> _heap = [];
    private readonly Dictionary<int, int> _pos = [];

    public int Count => _heap.Count;

    public void PushOrDecrease(int id, long priority)
    {
        if (_pos.TryGetValue(id, out int idx))
        {
            if (priority < _heap[idx].Priority)
            {
                _heap[idx] = (id, priority);
                SiftUp(idx);
            }
            return;
        }

        _heap.Add((id, priority));
        int newIdx = _heap.Count - 1;
        _pos[id] = newIdx;
        SiftUp(newIdx);
    }

    public (int Id, long Priority) PopMin()
    {
        if (_heap.Count == 0) throw new InvalidOperationException("Heap kosong.");
        var min = _heap[0];
        _pos.Remove(min.Id);

        int last = _heap.Count - 1;
        if (last > 0)
        {
            _heap[0] = _heap[last];
            _pos[_heap[0].Id] = 0;
            _heap.RemoveAt(last);
            SiftDown(0);
        }
        else
        {
            _heap.RemoveAt(0);
        }
        return min;
    }

    private void SiftUp(int idx)
    {
        var item = _heap[idx];
        while (idx > 0)
        {
            int p = (idx - 1) >> 1;
            if (item.Priority >= _heap[p].Priority) break;
            _heap[idx] = _heap[p];
            _pos[_heap[idx].Id] = idx;
            idx = p;
        }
        _heap[idx] = item;
        _pos[item.Id] = idx;
    }

    private void SiftDown(int idx)
    {
        var item = _heap[idx];
        int n = _heap.Count;
        while (true)
        {
            int l = (idx << 1) + 1;
            if (l >= n) break;
            int r = l + 1;
            int best = (r < n && _heap[r].Priority < _heap[l].Priority) ? r : l;
            if (item.Priority <= _heap[best].Priority) break;
            _heap[idx] = _heap[best];
            _pos[_heap[idx].Id] = idx;
            idx = best;
        }
        _heap[idx] = item;
        _pos[item.Id] = idx;
    }
}

public static class HeapSort
{
    public static void SortInPlace(Span<int> span)
    {
        int n = span.Length;
        for (int i = n / 2 - 1; i >= 0; i--) SiftDownMax(span, i, n);
        for (int end = n - 1; end > 0; end--)
        {
            (span[0], span[end]) = (span[end], span[0]);
            SiftDownMax(span, 0, end);
        }
    }

    private static void SiftDownMax(Span<int> a, int i, int n)
    {
        while (true)
        {
            int largest = i;
            int l = 2 * i + 1;
            int r = l + 1;
            if (l < n && a[l] > a[largest]) largest = l;
            if (r < n && a[r] > a[largest]) largest = r;
            if (largest == i) break;
            (a[i], a[largest]) = (a[largest], a[i]);
            i = largest;
        }
    }
}
