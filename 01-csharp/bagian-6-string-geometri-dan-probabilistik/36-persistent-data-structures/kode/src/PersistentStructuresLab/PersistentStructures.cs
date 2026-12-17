namespace PersistentStructuresLab;

/// <summary>
/// Persistent Segment Tree dengan Path Copying pada arena List&lt;Node&gt;:
/// setiap update membentuk versi baru dengan hanya mengalokasikan O(log N) simpul baru.
/// </summary>
public sealed class PersistentSegmentTree
{
    private readonly record struct Node(long Sum, int Left, int Right);

    private readonly int _n;
    private readonly List<Node> _nodes = [];
    private readonly List<int> _roots = [];

    public int VersionCount => _roots.Count;
    public int TotalNodes => _nodes.Count;

    public PersistentSegmentTree(ReadOnlySpan<long> initial)
    {
        if (initial.Length == 0) throw new ArgumentException("Array awal tidak boleh kosong.", nameof(initial));
        _n = initial.Length;
        int root = Build(initial, 0, _n - 1);
        _roots.Add(root);
    }

    public int Update(int baseVersion, int index, long newValue)
    {
        ValidateVersion(baseVersion);
        if (index < 0 || index >= _n) throw new ArgumentOutOfRangeException(nameof(index));
        int newRoot = UpdateNode(_roots[baseVersion], 0, _n - 1, index, newValue);
        _roots.Add(newRoot);
        return _roots.Count - 1;
    }

    public long RangeSum(int version, int left, int right)
    {
        ValidateVersion(version);
        if (left < 0 || right >= _n || left > right)
            throw new ArgumentOutOfRangeException(nameof(left));
        return QueryNode(_roots[version], 0, _n - 1, left, right);
    }

    private int Build(ReadOnlySpan<long> initial, int l, int r)
    {
        if (l == r)
        {
            _nodes.Add(new Node(initial[l], -1, -1));
            return _nodes.Count - 1;
        }
        int mid = l + ((r - l) >> 1);
        int leftChild = Build(initial, l, mid);
        int rightChild = Build(initial, mid + 1, r);
        long sum = _nodes[leftChild].Sum + _nodes[rightChild].Sum;
        _nodes.Add(new Node(sum, leftChild, rightChild));
        return _nodes.Count - 1;
    }

    private int UpdateNode(int nodeIdx, int l, int r, int targetIdx, long newValue)
    {
        if (l == r)
        {
            _nodes.Add(new Node(newValue, -1, -1));
            return _nodes.Count - 1;
        }
        int mid = l + ((r - l) >> 1);
        Node cur = _nodes[nodeIdx];
        int leftChild = cur.Left;
        int rightChild = cur.Right;
        if (targetIdx <= mid)
        {
            leftChild = UpdateNode(cur.Left, l, mid, targetIdx, newValue);
        }
        else
        {
            rightChild = UpdateNode(cur.Right, mid + 1, r, targetIdx, newValue);
        }
        long sum = _nodes[leftChild].Sum + _nodes[rightChild].Sum;
        _nodes.Add(new Node(sum, leftChild, rightChild));
        return _nodes.Count - 1;
    }

    private long QueryNode(int nodeIdx, int l, int r, int ql, int qr)
    {
        if (ql <= l && r <= qr) return _nodes[nodeIdx].Sum;
        int mid = l + ((r - l) >> 1);
        Node cur = _nodes[nodeIdx];
        long total = 0;
        if (ql <= mid) total += QueryNode(cur.Left, l, mid, ql, qr);
        if (qr > mid) total += QueryNode(cur.Right, mid + 1, r, ql, qr);
        return total;
    }

    private void ValidateVersion(int version)
    {
        if (version < 0 || version >= _roots.Count)
            throw new ArgumentOutOfRangeException(nameof(version));
    }
}

/// <summary>
/// Persistent Immutable Stack dengan Structural Sharing (Tail berbagi referensi yang sama).
/// </summary>
public sealed class PersistentStack<T>
{
    public static PersistentStack<T> Empty { get; } = new(default!, null, 0);

    public T Head { get; }
    public PersistentStack<T>? Tail { get; }
    public int Count { get; }
    public bool IsEmpty => Count == 0;

    private PersistentStack(T head, PersistentStack<T>? tail, int count)
    {
        Head = head;
        Tail = tail;
        Count = count;
    }

    public PersistentStack<T> Push(T value) => new(value, this, Count + 1);

    public PersistentStack<T> Pop() =>
        IsEmpty ? throw new InvalidOperationException("Stack kosong.") : Tail!;

    public T Peek() =>
        IsEmpty ? throw new InvalidOperationException("Stack kosong.") : Head;
}
