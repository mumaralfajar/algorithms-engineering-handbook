namespace MiniStorage;

/// <summary>
/// LRU Buffer Pool O(1) berbasis Dictionary + Doubly Linked List dengan sentinel node.
/// </summary>
public sealed class LruBufferPool<TKey, TValue> where TKey : notnull
{
    private sealed class Node(TKey key, TValue value)
    {
        public TKey Key { get; } = key;
        public TValue Value { get; set; } = value;
        public Node? Prev { get; set; }
        public Node? Next { get; set; }
    }

    private readonly int _capacity;
    private readonly Dictionary<TKey, Node> _map;
    private readonly Node _head = new(default!, default!);
    private readonly Node _tail = new(default!, default!);

    public int Count => _map.Count;
    public long Evictions { get; private set; }

    public LruBufferPool(int capacity)
    {
        if (capacity <= 0) throw new ArgumentOutOfRangeException(nameof(capacity));
        _capacity = capacity;
        _map = new Dictionary<TKey, Node>(capacity);
        _head.Next = _tail;
        _tail.Prev = _head;
    }

    public bool TryGet(TKey key, out TValue value)
    {
        if (_map.TryGetValue(key, out var node))
        {
            MoveToFront(node);
            value = node.Value;
            return true;
        }
        value = default!;
        return false;
    }

    public void Put(TKey key, TValue value)
    {
        if (_map.TryGetValue(key, out var existing))
        {
            existing.Value = value;
            MoveToFront(existing);
            return;
        }

        if (_map.Count == _capacity)
        {
            var lru = _tail.Prev!;
            Unlink(lru);
            _map.Remove(lru.Key);
            Evictions++;
        }

        var node = new Node(key, value);
        InsertAfterHead(node);
        _map[key] = node;
    }

    public bool Remove(TKey key)
    {
        if (!_map.Remove(key, out var node)) return false;
        Unlink(node);
        return true;
    }

    public IReadOnlyList<TKey> KeysMostRecentFirst()
    {
        var keys = new List<TKey>(_map.Count);
        for (var curr = _head.Next; curr is not null && curr != _tail; curr = curr.Next)
        {
            keys.Add(curr.Key);
        }
        return keys;
    }

    public void AssertInvariants()
    {
        if (_map.Count > _capacity)
            throw new InvalidOperationException("LRU melebihi kapasitas.");

        int walked = 0;
        var seen = new HashSet<TKey>();
        var prev = _head;
        for (var curr = _head.Next; curr is not null && curr != _tail; prev = curr, curr = curr.Next)
        {
            if (curr.Prev != prev)
                throw new InvalidOperationException("Link Prev/Next rusak.");
            if (!_map.TryGetValue(curr.Key, out var mapped) || !ReferenceEquals(mapped, curr))
                throw new InvalidOperationException("Dictionary tidak sinkron dengan list.");
            if (!seen.Add(curr.Key))
                throw new InvalidOperationException("Kunci duplikat di list.");
            walked++;
            if (walked > _capacity)
                throw new InvalidOperationException("Siklus terdeteksi di LRU.");
        }
        if (walked != _map.Count)
            throw new InvalidOperationException($"Panjang list {walked} != map count {_map.Count}.");
    }

    private void MoveToFront(Node node)
    {
        Unlink(node);
        InsertAfterHead(node);
    }

    private void InsertAfterHead(Node node)
    {
        node.Prev = _head;
        node.Next = _head.Next;
        _head.Next!.Prev = node;
        _head.Next = node;
    }

    private static void Unlink(Node node)
    {
        node.Prev!.Next = node.Next;
        node.Next!.Prev = node.Prev;
        node.Prev = null;
        node.Next = null;
    }
}
