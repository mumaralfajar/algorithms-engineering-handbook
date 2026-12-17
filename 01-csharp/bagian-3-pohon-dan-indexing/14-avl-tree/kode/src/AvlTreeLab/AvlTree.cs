namespace AvlTreeLab;

/// <summary>
/// AVL Tree dengan invariant |height(left) - height(right)| <= 1
/// dan empat kasus rotasi (LL, RR, LR, RL).
/// </summary>
public sealed class AvlTree<TKey, TValue> where TKey : IComparable<TKey>
{
    private sealed class Node
    {
        public TKey Key;
        public TValue Value;
        public Node? Left;
        public Node? Right;
        public int Height = 1;

        public Node(TKey key, TValue value)
        {
            Key = key;
            Value = value;
        }
    }

    private Node? _root;
    public int Count { get; private set; }
    public int Height => HeightOf(_root);

    public void Insert(TKey key, TValue value)
    {
        bool inserted = false;
        _root = Insert(_root, key, value, ref inserted);
        if (inserted) Count++;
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
        if (removed) Count--;
        return removed;
    }

    public void AssertInvariants()
    {
        int counted = VerifyNode(_root, hasMin: false, default!, hasMax: false, default!);
        if (counted != Count)
            throw new InvalidOperationException($"Invariant Count gagal: {counted} != {Count}");
    }

    private static int HeightOf(Node? node) => node?.Height ?? 0;

    private static int BalanceFactor(Node? node) =>
        node is null ? 0 : HeightOf(node.Left) - HeightOf(node.Right);

    private static void UpdateHeight(Node node) =>
        node.Height = 1 + Math.Max(HeightOf(node.Left), HeightOf(node.Right));

    private static Node RotateRight(Node y)
    {
        var x = y.Left!;
        var t2 = x.Right;
        x.Right = y;
        y.Left = t2;
        UpdateHeight(y);
        UpdateHeight(x);
        return x;
    }

    private static Node RotateLeft(Node x)
    {
        var y = x.Right!;
        var t2 = y.Left;
        y.Left = x;
        x.Right = t2;
        UpdateHeight(x);
        UpdateHeight(y);
        return y;
    }

    private static Node Rebalance(Node node)
    {
        UpdateHeight(node);
        int bf = BalanceFactor(node);

        if (bf > 1)
        {
            if (BalanceFactor(node.Left) < 0)
            {
                node.Left = RotateLeft(node.Left!); // LR
            }
            return RotateRight(node); // LL
        }
        if (bf < -1)
        {
            if (BalanceFactor(node.Right) > 0)
            {
                node.Right = RotateRight(node.Right!); // RL
            }
            return RotateLeft(node); // RR
        }
        return node;
    }

    private static Node Insert(Node? node, TKey key, TValue value, ref bool inserted)
    {
        if (node is null)
        {
            inserted = true;
            return new Node(key, value);
        }
        int cmp = key.CompareTo(node.Key);
        if (cmp < 0) node.Left = Insert(node.Left, key, value, ref inserted);
        else if (cmp > 0) node.Right = Insert(node.Right, key, value, ref inserted);
        else
        {
            node.Value = value;
            return node;
        }
        return Rebalance(node);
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

            var minRight = node.Right;
            while (minRight.Left is not null) minRight = minRight.Left;
            node.Key = minRight.Key;
            node.Value = minRight.Value;
            bool dummy = false;
            node.Right = Remove(node.Right, minRight.Key, ref dummy);
        }
        return Rebalance(node);
    }

    private static int VerifyNode(Node? node, bool hasMin, TKey min, bool hasMax, TKey max)
    {
        if (node is null) return 0;
        if (hasMin && node.Key.CompareTo(min) <= 0)
            throw new InvalidOperationException($"BST invariant dilanggar pada {node.Key}");
        if (hasMax && node.Key.CompareTo(max) >= 0)
            throw new InvalidOperationException($"BST invariant dilanggar pada {node.Key}");

        int leftCount = VerifyNode(node.Left, hasMin, min, hasMax: true, node.Key);
        int rightCount = VerifyNode(node.Right, hasMin: true, node.Key, hasMax, max);
        int expectedHeight = 1 + Math.Max(HeightOf(node.Left), HeightOf(node.Right));
        if (node.Height != expectedHeight)
            throw new InvalidOperationException($"Height invariant gagal pada {node.Key}");
        int bf = BalanceFactor(node);
        if (bf < -1 || bf > 1)
            throw new InvalidOperationException($"AVL balance factor dilanggar pada {node.Key}: bf={bf}");
        return 1 + leftCount + rightCount;
    }
}
