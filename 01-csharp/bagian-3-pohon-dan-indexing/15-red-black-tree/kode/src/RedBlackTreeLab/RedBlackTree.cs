namespace RedBlackTreeLab;

/// <summary>
/// Red-Black Tree sesuai CLRS dengan sentinel Nil hitam tunggal,
/// InsertFixup (3 kasus) dan DeleteFixup (4 kasus).
/// </summary>
public sealed class RedBlackTree<TKey, TValue> where TKey : IComparable<TKey>
{
    private sealed class Node
    {
        public TKey Key;
        public TValue Value;
        public bool IsRed;
        public Node Left = null!;
        public Node Right = null!;
        public Node Parent = null!;

        public Node(TKey key, TValue value, bool isRed)
        {
            Key = key;
            Value = value;
            IsRed = isRed;
        }
    }

    private readonly Node _nil;
    private Node _root;

    public int Count { get; private set; }

    public RedBlackTree()
    {
        _nil = new Node(default!, default!, isRed: false);
        _nil.Left = _nil;
        _nil.Right = _nil;
        _nil.Parent = _nil;
        _root = _nil;
    }

    public int Height => ComputeHeight(_root);

    public int BlackHeight
    {
        get
        {
            int bh = 0;
            var curr = _root;
            while (curr != _nil)
            {
                if (!curr.IsRed) bh++;
                curr = curr.Left;
            }
            return bh;
        }
    }

    public void Insert(TKey key, TValue value)
    {
        Node y = _nil;
        Node x = _root;
        while (x != _nil)
        {
            y = x;
            int cmp = key.CompareTo(x.Key);
            if (cmp < 0) x = x.Left;
            else if (cmp > 0) x = x.Right;
            else
            {
                x.Value = value;
                return;
            }
        }

        var z = new Node(key, value, isRed: true)
        {
            Parent = y,
            Left = _nil,
            Right = _nil
        };

        if (y == _nil) _root = z;
        else if (key.CompareTo(y.Key) < 0) y.Left = z;
        else y.Right = z;

        Count++;
        InsertFixup(z);
    }

    public bool TryGet(TKey key, out TValue value)
    {
        var curr = _root;
        while (curr != _nil)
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
        var z = FindNode(key);
        if (z == _nil) return false;

        Node y = z;
        bool yOriginalRed = y.IsRed;
        Node x;

        if (z.Left == _nil)
        {
            x = z.Right;
            Transplant(z, z.Right);
        }
        else if (z.Right == _nil)
        {
            x = z.Left;
            Transplant(z, z.Left);
        }
        else
        {
            y = Minimum(z.Right);
            yOriginalRed = y.IsRed;
            x = y.Right;
            if (y.Parent == z)
            {
                x.Parent = y;
            }
            else
            {
                Transplant(y, y.Right);
                y.Right = z.Right;
                y.Right.Parent = y;
            }
            Transplant(z, y);
            y.Left = z.Left;
            y.Left.Parent = y;
            y.IsRed = z.IsRed;
        }

        Count--;
        if (!yOriginalRed)
        {
            DeleteFixup(x);
        }
        _nil.Parent = _nil;
        return true;
    }

    public void AssertInvariants()
    {
        if (_nil.IsRed)
            throw new InvalidOperationException("Sentinel Nil wajib berwarna hitam");
        if (_root != _nil && _root.IsRed)
            throw new InvalidOperationException("Properti 2 dilanggar: Root wajib berwarna hitam");

        int expectedBlackHeight = -1;
        int counted = VerifyNode(_root, hasMin: false, default!, hasMax: false, default!, 0, ref expectedBlackHeight);
        if (counted != Count)
            throw new InvalidOperationException($"Count mismatch: {counted} != {Count}");
    }

    private Node FindNode(TKey key)
    {
        var curr = _root;
        while (curr != _nil)
        {
            int cmp = key.CompareTo(curr.Key);
            if (cmp < 0) curr = curr.Left;
            else if (cmp > 0) curr = curr.Right;
            else return curr;
        }
        return _nil;
    }

    private Node Minimum(Node node)
    {
        while (node.Left != _nil) node = node.Left;
        return node;
    }

    private void Transplant(Node u, Node v)
    {
        if (u.Parent == _nil) _root = v;
        else if (u == u.Parent.Left) u.Parent.Left = v;
        else u.Parent.Right = v;
        v.Parent = u.Parent;
    }

    private void RotateLeft(Node x)
    {
        Node y = x.Right;
        x.Right = y.Left;
        if (y.Left != _nil) y.Left.Parent = x;
        y.Parent = x.Parent;
        if (x.Parent == _nil) _root = y;
        else if (x == x.Parent.Left) x.Parent.Left = y;
        else x.Parent.Right = y;
        y.Left = x;
        x.Parent = y;
    }

    private void RotateRight(Node y)
    {
        Node x = y.Left;
        y.Left = x.Right;
        if (x.Right != _nil) x.Right.Parent = y;
        x.Parent = y.Parent;
        if (y.Parent == _nil) _root = x;
        else if (y == y.Parent.Right) y.Parent.Right = x;
        else y.Parent.Left = x;
        x.Right = y;
        y.Parent = x;
    }

    private void InsertFixup(Node z)
    {
        while (z.Parent.IsRed)
        {
            if (z.Parent == z.Parent.Parent.Left)
            {
                Node y = z.Parent.Parent.Right; // Uncle
                if (y.IsRed)
                {
                    // Kasus 1: Uncle merah -> recolor
                    z.Parent.IsRed = false;
                    y.IsRed = false;
                    z.Parent.Parent.IsRed = true;
                    z = z.Parent.Parent;
                }
                else
                {
                    if (z == z.Parent.Right)
                    {
                        // Kasus 2: zig-zag -> rotasi kiri
                        z = z.Parent;
                        RotateLeft(z);
                    }
                    // Kasus 3: lurus -> recolor + rotasi kanan
                    z.Parent.IsRed = false;
                    z.Parent.Parent.IsRed = true;
                    RotateRight(z.Parent.Parent);
                }
            }
            else
            {
                Node y = z.Parent.Parent.Left; // Uncle
                if (y.IsRed)
                {
                    z.Parent.IsRed = false;
                    y.IsRed = false;
                    z.Parent.Parent.IsRed = true;
                    z = z.Parent.Parent;
                }
                else
                {
                    if (z == z.Parent.Left)
                    {
                        z = z.Parent;
                        RotateRight(z);
                    }
                    z.Parent.IsRed = false;
                    z.Parent.Parent.IsRed = true;
                    RotateLeft(z.Parent.Parent);
                }
            }
        }
        _root.IsRed = false;
    }

    private void DeleteFixup(Node x)
    {
        while (x != _root && !x.IsRed)
        {
            if (x == x.Parent.Left)
            {
                Node w = x.Parent.Right;
                if (w.IsRed)
                {
                    // Kasus 1: sibling merah
                    w.IsRed = false;
                    x.Parent.IsRed = true;
                    RotateLeft(x.Parent);
                    w = x.Parent.Right;
                }
                if (!w.Left.IsRed && !w.Right.IsRed)
                {
                    // Kasus 2: kedua keponakan hitam
                    w.IsRed = true;
                    x = x.Parent;
                }
                else
                {
                    if (!w.Right.IsRed)
                    {
                        // Kasus 3: keponakan luar hitam, dalam merah
                        w.Left.IsRed = false;
                        w.IsRed = true;
                        RotateRight(w);
                        w = x.Parent.Right;
                    }
                    // Kasus 4: keponakan luar merah
                    w.IsRed = x.Parent.IsRed;
                    x.Parent.IsRed = false;
                    w.Right.IsRed = false;
                    RotateLeft(x.Parent);
                    x = _root;
                }
            }
            else
            {
                Node w = x.Parent.Left;
                if (w.IsRed)
                {
                    w.IsRed = false;
                    x.Parent.IsRed = true;
                    RotateRight(x.Parent);
                    w = x.Parent.Left;
                }
                if (!w.Right.IsRed && !w.Left.IsRed)
                {
                    w.IsRed = true;
                    x = x.Parent;
                }
                else
                {
                    if (!w.Left.IsRed)
                    {
                        w.Right.IsRed = false;
                        w.IsRed = true;
                        RotateLeft(w);
                        w = x.Parent.Left;
                    }
                    w.IsRed = x.Parent.IsRed;
                    x.Parent.IsRed = false;
                    w.Left.IsRed = false;
                    RotateRight(x.Parent);
                    x = _root;
                }
            }
        }
        x.IsRed = false;
    }

    private int ComputeHeight(Node node)
    {
        if (node == _nil) return 0;
        return 1 + Math.Max(ComputeHeight(node.Left), ComputeHeight(node.Right));
    }

    private int VerifyNode(
        Node node,
        bool hasMin,
        TKey min,
        bool hasMax,
        TKey max,
        int blackSoFar,
        ref int expectedBlackHeight)
    {
        if (node == _nil)
        {
            if (expectedBlackHeight == -1) expectedBlackHeight = blackSoFar;
            else if (blackSoFar != expectedBlackHeight)
                throw new InvalidOperationException($"Properti 5 dilanggar: black-height {blackSoFar} != {expectedBlackHeight}");
            return 0;
        }

        if (hasMin && node.Key.CompareTo(min) <= 0)
            throw new InvalidOperationException($"BST invariant dilanggar pada {node.Key}");
        if (hasMax && node.Key.CompareTo(max) >= 0)
            throw new InvalidOperationException($"BST invariant dilanggar pada {node.Key}");

        if (node.IsRed && (node.Left.IsRed || node.Right.IsRed))
            throw new InvalidOperationException($"Properti 4 dilanggar: dua node merah berturut-turut di {node.Key}");

        int nextBlack = blackSoFar + (node.IsRed ? 0 : 1);
        int left = VerifyNode(node.Left, hasMin, min, hasMax: true, node.Key, nextBlack, ref expectedBlackHeight);
        int right = VerifyNode(node.Right, hasMin: true, node.Key, hasMax, max, nextBlack, ref expectedBlackHeight);
        return 1 + left + right;
    }
}
