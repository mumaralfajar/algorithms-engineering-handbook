namespace OrderStatTreeLab;

/// <summary>
/// Binary Search Tree teraugmentasi dengan ukuran subpohon (SubtreeSize)
/// untuk mendukung Select(k) dan Rank(key) dalam O(h).
/// </summary>
public sealed class OrderStatisticBst<TKey, TValue> where TKey : IComparable<TKey>
{
    private sealed class Node
    {
        public TKey Key;
        public TValue Value;
        public Node? Left;
        public Node? Right;
        public int Size = 1;

        public Node(TKey key, TValue value)
        {
            Key = key;
            Value = value;
        }
    }

    private Node? _root;

    public int Count => SizeOf(_root);

    public void Insert(TKey key, TValue value)
    {
        _root = Insert(_root, key, value);
    }

    public bool TryGet(TKey key, out TValue value)
    {
        var curr = _root;
        while (curr is not null)
        {
            int cmp = key.CompareTo(curr.Key);
            if (cmp < 0) curr = curr.Left;
            else if (cmp > 0) curr = curr.Right;
            else
            {
                value = curr.Value;
                return true;
            }
        }
        value = default!;
        return false;
    }

    public bool Remove(TKey key)
    {
        bool removed = false;
        _root = Remove(_root, key, ref removed);
        return removed;
    }

    /// <summary>
    /// Mengembalikan pasangan (Key, Value) pada urutan ke-k berbasis nol (0 <= k < Count).
    /// </summary>
    public KeyValuePair<TKey, TValue> Select(int zeroBasedRank)
    {
        if (zeroBasedRank < 0 || zeroBasedRank >= Count)
            throw new ArgumentOutOfRangeException(nameof(zeroBasedRank));

        var curr = _root!;
        int k = zeroBasedRank;
        while (true)
        {
            int leftSize = SizeOf(curr.Left);
            if (k < leftSize)
            {
                curr = curr.Left!;
            }
            else if (k > leftSize)
            {
                k -= leftSize + 1;
                curr = curr.Right!;
            }
            else
            {
                return new KeyValuePair<TKey, TValue>(curr.Key, curr.Value);
            }
        }
    }

    /// <summary>
    /// Menghitung jumlah kunci di dalam pohon yang bernilai strictly < key.
    /// </summary>
    public int Rank(TKey key)
    {
        int rank = 0;
        var curr = _root;
        while (curr is not null)
        {
            int cmp = key.CompareTo(curr.Key);
            if (cmp <= 0)
            {
                curr = curr.Left;
            }
            else
            {
                rank += SizeOf(curr.Left) + 1;
                curr = curr.Right;
            }
        }
        return rank;
    }

    public bool TrySuccessor(TKey key, out TKey successor)
    {
        var curr = _root;
        Node? candidate = null;
        while (curr is not null)
        {
            int cmp = key.CompareTo(curr.Key);
            if (cmp < 0)
            {
                candidate = curr;
                curr = curr.Left;
            }
            else
            {
                curr = curr.Right;
            }
        }
        if (candidate is not null)
        {
            successor = candidate.Key;
            return true;
        }
        successor = default!;
        return false;
    }

    public bool TryPredecessor(TKey key, out TKey predecessor)
    {
        var curr = _root;
        Node? candidate = null;
        while (curr is not null)
        {
            int cmp = key.CompareTo(curr.Key);
            if (cmp > 0)
            {
                candidate = curr;
                curr = curr.Right;
            }
            else
            {
                curr = curr.Left;
            }
        }
        if (candidate is not null)
        {
            predecessor = candidate.Key;
            return true;
        }
        predecessor = default!;
        return false;
    }

    public List<KeyValuePair<TKey, TValue>> InOrder()
    {
        var list = new List<KeyValuePair<TKey, TValue>>(Count);
        InOrder(_root, list);
        return list;
    }

    public void AssertInvariants()
    {
        int counted = VerifyNode(_root, hasMin: false, default!, hasMax: false, default!);
        if (counted != Count)
            throw new InvalidOperationException($"Invariant Count gagal: {counted} != {Count}");
    }

    private static int SizeOf(Node? node) => node?.Size ?? 0;

    private static void UpdateSize(Node node)
    {
        node.Size = 1 + SizeOf(node.Left) + SizeOf(node.Right);
    }

    private static Node Insert(Node? node, TKey key, TValue value)
    {
        if (node is null) return new Node(key, value);
        int cmp = key.CompareTo(node.Key);
        if (cmp < 0) node.Left = Insert(node.Left, key, value);
        else if (cmp > 0) node.Right = Insert(node.Right, key, value);
        else node.Value = value;
        UpdateSize(node);
        return node;
    }

    private static Node? Remove(Node? node, TKey key, ref bool removed)
    {
        if (node is null) return null;
        int cmp = key.CompareTo(node.Key);
        if (cmp < 0)
        {
            node.Left = Remove(node.Left, key, ref removed);
        }
        else if (cmp > 0)
        {
            node.Right = Remove(node.Right, key, ref removed);
        }
        else
        {
            removed = true;
            if (node.Left is null) return node.Right;
            if (node.Right is null) return node.Left;

            // Kasus 3 Hibbard deletion: ganti dengan in-order successor (minimum subpohon kanan)
            var minRight = node.Right;
            while (minRight.Left is not null) minRight = minRight.Left;
            node.Key = minRight.Key;
            node.Value = minRight.Value;
            bool dummy = false;
            node.Right = Remove(node.Right, minRight.Key, ref dummy);
        }
        UpdateSize(node);
        return node;
    }

    private static void InOrder(Node? node, List<KeyValuePair<TKey, TValue>> list)
    {
        if (node is null) return;
        InOrder(node.Left, list);
        list.Add(new KeyValuePair<TKey, TValue>(node.Key, node.Value));
        InOrder(node.Right, list);
    }

    private static int VerifyNode(Node? node, bool hasMin, TKey min, bool hasMax, TKey max)
    {
        if (node is null) return 0;
        if (hasMin && node.Key.CompareTo(min) <= 0)
            throw new InvalidOperationException($"BST invariant dilanggar: {node.Key} <= {min}");
        if (hasMax && node.Key.CompareTo(max) >= 0)
            throw new InvalidOperationException($"BST invariant dilanggar: {node.Key} >= {max}");

        int leftCount = VerifyNode(node.Left, hasMin, min, hasMax: true, node.Key);
        int rightCount = VerifyNode(node.Right, hasMin: true, node.Key, hasMax, max);
        int expected = 1 + leftCount + rightCount;
        if (node.Size != expected)
            throw new InvalidOperationException($"SubtreeSize invariant gagal pada {node.Key}: {node.Size} != {expected}");
        return expected;
    }
}
