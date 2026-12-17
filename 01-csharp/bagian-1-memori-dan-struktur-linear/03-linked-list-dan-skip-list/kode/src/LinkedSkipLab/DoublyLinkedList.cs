namespace LinkedSkipLab;

/// <summary>
/// Doubly linked list dengan sentinel head dan tail untuk menghilangkan percabangan null pada O(1) mutasi.
/// </summary>
public sealed class DoublyLinkedList<T>
{
    public sealed class Node(T value)
    {
        public T Value { get; set; } = value;
        public Node? Prev { get; internal set; }
        public Node? Next { get; internal set; }
    }

    private readonly Node _head = new(default!);
    private readonly Node _tail = new(default!);

    public int Count { get; private set; }

    public DoublyLinkedList()
    {
        _head.Next = _tail;
        _tail.Prev = _head;
    }

    public Node AddFirst(T value) => InsertBetween(_head, _head.Next!, value);
    public Node AddLast(T value) => InsertBetween(_tail.Prev!, _tail, value);

    public void MoveToFront(Node node)
    {
        Unlink(node);
        node.Prev = _head;
        node.Next = _head.Next;
        _head.Next!.Prev = node;
        _head.Next = node;
        Count++;
    }

    public T Remove(Node node)
    {
        if (node == _head || node == _tail) throw new InvalidOperationException("Tidak boleh menghapus sentinel.");
        Unlink(node);
        return node.Value;
    }

    public T RemoveLast()
    {
        if (Count == 0) throw new InvalidOperationException("List kosong.");
        return Remove(_tail.Prev!);
    }

    public void AssertInvariants()
    {
        if (_head.Prev is not null || _tail.Next is not null)
            throw new InvalidOperationException("Invariant sentinel rusak.");

        int forward = 0;
        var curr = _head.Next;
        var prev = _head;
        while (curr is not null && curr != _tail)
        {
            if (curr.Prev != prev)
                throw new InvalidOperationException("Pointer Prev tidak konsisten dengan Next.");
            forward++;
            prev = curr;
            curr = curr.Next;
            if (forward > Count + 1)
                throw new InvalidOperationException("Siklus terdeteksi di DoublyLinkedList.");
        }
        if (curr != _tail || _tail.Prev != prev || forward != Count)
            throw new InvalidOperationException($"Jumlah node ({forward}) != Count ({Count}).");
    }

    private Node InsertBetween(Node left, Node right, T value)
    {
        var node = new Node(value) { Prev = left, Next = right };
        left.Next = node;
        right.Prev = node;
        Count++;
        return node;
    }

    private void Unlink(Node node)
    {
        node.Prev!.Next = node.Next;
        node.Next!.Prev = node.Prev;
        node.Prev = null;
        node.Next = null;
        Count--;
    }
}
