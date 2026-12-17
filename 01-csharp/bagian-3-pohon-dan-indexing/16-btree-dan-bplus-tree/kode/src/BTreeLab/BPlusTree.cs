namespace BTreeLab;

/// <summary>
/// B+Tree dengan minimum degree t >= 2, leaf linked chain untuk RangeScan,
/// serta split, borrow, dan merge penuh pada penyisipan dan penghapusan.
/// </summary>
public sealed class BPlusTree<TKey, TValue> where TKey : IComparable<TKey>
{
    private abstract class Node
    {
        public readonly List<TKey> Keys = [];
        public abstract bool IsLeaf { get; }
    }

    private sealed class LeafNode : Node
    {
        public readonly List<TValue> Values = [];
        public LeafNode? Next;
        public override bool IsLeaf => true;
    }

    private sealed class InternalNode : Node
    {
        public readonly List<Node> Children = [];
        public override bool IsLeaf => false;
    }

    private readonly int _minDegree;
    private readonly int _maxKeys;
    private readonly int _minKeys;
    private Node _root;

    public int Count { get; private set; }

    public int Height
    {
        get
        {
            int h = 1;
            var curr = _root;
            while (curr is InternalNode internalNode)
            {
                h++;
                curr = internalNode.Children[0];
            }
            return Count == 0 ? 0 : h;
        }
    }

    public BPlusTree(int minDegree = 3)
    {
        if (minDegree < 2)
            throw new ArgumentOutOfRangeException(nameof(minDegree), "minDegree minimal 2");
        _minDegree = minDegree;
        _maxKeys = 2 * minDegree - 1;
        _minKeys = minDegree - 1;
        _root = new LeafNode();
    }

    public bool TryGet(TKey key, out TValue value)
    {
        var leaf = FindLeaf(key);
        int idx = LowerBound(leaf.Keys, key);
        if (idx < leaf.Keys.Count && leaf.Keys[idx].CompareTo(key) == 0)
        {
            value = leaf.Values[idx];
            return true;
        }
        value = default!;
        return false;
    }

    public void Put(TKey key, TValue value)
    {
        var split = Insert(_root, key, value);
        if (split is not null)
        {
            var newRoot = new InternalNode();
            newRoot.Keys.Add(split.Value.PromotedKey);
            newRoot.Children.Add(_root);
            newRoot.Children.Add(split.Value.RightNode);
            _root = newRoot;
        }
    }

    public bool Remove(TKey key)
    {
        bool removed = Remove(_root, key);
        if (_root is InternalNode rootInternal && rootInternal.Keys.Count == 0)
        {
            _root = rootInternal.Children[0];
        }
        return removed;
    }

    public List<KeyValuePair<TKey, TValue>> RangeScan(TKey minKey, TKey maxKey)
    {
        var result = new List<KeyValuePair<TKey, TValue>>();
        if (minKey.CompareTo(maxKey) > 0 || Count == 0)
            return result;

        var leaf = FindLeaf(minKey);
        int idx = LowerBound(leaf.Keys, minKey);
        while (leaf is not null)
        {
            for (; idx < leaf.Keys.Count; idx++)
            {
                var k = leaf.Keys[idx];
                if (k.CompareTo(maxKey) > 0)
                    return result;
                result.Add(new KeyValuePair<TKey, TValue>(k, leaf.Values[idx]));
            }
            leaf = leaf.Next;
            idx = 0;
        }
        return result;
    }

    public void AssertInvariants()
    {
        int expectedDepth = -1;
        var leaves = new List<LeafNode>();
        VerifyNode(_root, isRoot: true, depth: 0, ref expectedDepth, leaves);

        int totalFromLeaves = 0;
        for (int i = 0; i < leaves.Count; i++)
        {
            var leaf = leaves[i];
            totalFromLeaves += leaf.Keys.Count;
            if (i + 1 < leaves.Count && !ReferenceEquals(leaf.Next, leaves[i + 1]))
                throw new InvalidOperationException("Invariant Next chain leaf B+Tree terputus");
            if (i == leaves.Count - 1 && leaf.Next is not null)
                throw new InvalidOperationException("Leaf terakhir harus memiliki Next == null");
        }
        if (totalFromLeaves != Count)
            throw new InvalidOperationException($"Invariant Count gagal: {totalFromLeaves} != {Count}");
    }

    private LeafNode FindLeaf(TKey key)
    {
        var curr = _root;
        while (curr is InternalNode internalNode)
        {
            int childIdx = UpperBound(internalNode.Keys, key);
            curr = internalNode.Children[childIdx];
        }
        return (LeafNode)curr;
    }

    private readonly record struct SplitResult(TKey PromotedKey, Node RightNode);

    private SplitResult? Insert(Node node, TKey key, TValue value)
    {
        if (node is LeafNode leaf)
        {
            int idx = LowerBound(leaf.Keys, key);
            if (idx < leaf.Keys.Count && leaf.Keys[idx].CompareTo(key) == 0)
            {
                leaf.Values[idx] = value;
                return null;
            }
            leaf.Keys.Insert(idx, key);
            leaf.Values.Insert(idx, value);
            Count++;

            if (leaf.Keys.Count <= _maxKeys)
                return null;

            int mid = leaf.Keys.Count / 2;
            var rightLeaf = new LeafNode();
            rightLeaf.Keys.AddRange(leaf.Keys.GetRange(mid, leaf.Keys.Count - mid));
            rightLeaf.Values.AddRange(leaf.Values.GetRange(mid, leaf.Values.Count - mid));
            leaf.Keys.RemoveRange(mid, leaf.Keys.Count - mid);
            leaf.Values.RemoveRange(mid, leaf.Values.Count - mid);

            rightLeaf.Next = leaf.Next;
            leaf.Next = rightLeaf;
            return new SplitResult(rightLeaf.Keys[0], rightLeaf);
        }

        var internalNode = (InternalNode)node;
        int childIdx = UpperBound(internalNode.Keys, key);
        var childSplit = Insert(internalNode.Children[childIdx], key, value);
        if (childSplit is null)
            return null;

        internalNode.Keys.Insert(childIdx, childSplit.Value.PromotedKey);
        internalNode.Children.Insert(childIdx + 1, childSplit.Value.RightNode);

        if (internalNode.Keys.Count <= _maxKeys)
            return null;

        int midIdx = internalNode.Keys.Count / 2;
        TKey promoted = internalNode.Keys[midIdx];
        var rightInternal = new InternalNode();
        rightInternal.Keys.AddRange(internalNode.Keys.GetRange(midIdx + 1, internalNode.Keys.Count - midIdx - 1));
        rightInternal.Children.AddRange(internalNode.Children.GetRange(midIdx + 1, internalNode.Children.Count - midIdx - 1));

        internalNode.Keys.RemoveRange(midIdx, internalNode.Keys.Count - midIdx);
        internalNode.Children.RemoveRange(midIdx + 1, internalNode.Children.Count - midIdx - 1);
        return new SplitResult(promoted, rightInternal);
    }

    private bool Remove(Node node, TKey key)
    {
        if (node is LeafNode leaf)
        {
            int idx = LowerBound(leaf.Keys, key);
            if (idx >= leaf.Keys.Count || leaf.Keys[idx].CompareTo(key) != 0)
                return false;

            leaf.Keys.RemoveAt(idx);
            leaf.Values.RemoveAt(idx);
            Count--;
            return true;
        }

        var internalNode = (InternalNode)node;
        int childIdx = UpperBound(internalNode.Keys, key);
        bool removed = Remove(internalNode.Children[childIdx], key);
        if (!removed)
            return false;

        if (internalNode.Children[childIdx].Keys.Count < _minKeys)
        {
            RebalanceChild(internalNode, childIdx);
        }
        return true;
    }

    private void RebalanceChild(InternalNode parent, int childIdx)
    {
        if (childIdx > 0 && parent.Children[childIdx - 1].Keys.Count > _minKeys)
        {
            BorrowFromLeft(parent, childIdx);
        }
        else if (childIdx + 1 < parent.Children.Count && parent.Children[childIdx + 1].Keys.Count > _minKeys)
        {
            BorrowFromRight(parent, childIdx);
        }
        else if (childIdx > 0)
        {
            MergeChildren(parent, childIdx - 1);
        }
        else
        {
            MergeChildren(parent, childIdx);
        }
    }

    private static void BorrowFromLeft(InternalNode parent, int childIdx)
    {
        var child = parent.Children[childIdx];
        var left = parent.Children[childIdx - 1];
        if (child is LeafNode leafChild && left is LeafNode leafLeft)
        {
            int last = leafLeft.Keys.Count - 1;
            leafChild.Keys.Insert(0, leafLeft.Keys[last]);
            leafChild.Values.Insert(0, leafLeft.Values[last]);
            leafLeft.Keys.RemoveAt(last);
            leafLeft.Values.RemoveAt(last);
            parent.Keys[childIdx - 1] = leafChild.Keys[0];
        }
        else
        {
            var intChild = (InternalNode)child;
            var intLeft = (InternalNode)left;
            int lastKey = intLeft.Keys.Count - 1;
            int lastChild = intLeft.Children.Count - 1;

            intChild.Keys.Insert(0, parent.Keys[childIdx - 1]);
            intChild.Children.Insert(0, intLeft.Children[lastChild]);
            parent.Keys[childIdx - 1] = intLeft.Keys[lastKey];
            intLeft.Keys.RemoveAt(lastKey);
            intLeft.Children.RemoveAt(lastChild);
        }
    }

    private static void BorrowFromRight(InternalNode parent, int childIdx)
    {
        var child = parent.Children[childIdx];
        var right = parent.Children[childIdx + 1];
        if (child is LeafNode leafChild && right is LeafNode leafRight)
        {
            leafChild.Keys.Add(leafRight.Keys[0]);
            leafChild.Values.Add(leafRight.Values[0]);
            leafRight.Keys.RemoveAt(0);
            leafRight.Values.RemoveAt(0);
            parent.Keys[childIdx] = leafRight.Keys[0];
        }
        else
        {
            var intChild = (InternalNode)child;
            var intRight = (InternalNode)right;

            intChild.Keys.Add(parent.Keys[childIdx]);
            intChild.Children.Add(intRight.Children[0]);
            parent.Keys[childIdx] = intRight.Keys[0];
            intRight.Keys.RemoveAt(0);
            intRight.Children.RemoveAt(0);
        }
    }

    private static void MergeChildren(InternalNode parent, int leftIdx)
    {
        var left = parent.Children[leftIdx];
        var right = parent.Children[leftIdx + 1];
        if (left is LeafNode leafLeft && right is LeafNode leafRight)
        {
            leafLeft.Keys.AddRange(leafRight.Keys);
            leafLeft.Values.AddRange(leafRight.Values);
            leafLeft.Next = leafRight.Next;
        }
        else
        {
            var intLeft = (InternalNode)left;
            var intRight = (InternalNode)right;
            intLeft.Keys.Add(parent.Keys[leftIdx]);
            intLeft.Keys.AddRange(intRight.Keys);
            intLeft.Children.AddRange(intRight.Children);
        }
        parent.Keys.RemoveAt(leftIdx);
        parent.Children.RemoveAt(leftIdx + 1);
    }

    private static int LowerBound(List<TKey> keys, TKey key)
    {
        int lo = 0, hi = keys.Count;
        while (lo < hi)
        {
            int mid = lo + ((hi - lo) >>> 1);
            if (keys[mid].CompareTo(key) < 0) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }

    private static int UpperBound(List<TKey> keys, TKey key)
    {
        int lo = 0, hi = keys.Count;
        while (lo < hi)
        {
            int mid = lo + ((hi - lo) >>> 1);
            if (keys[mid].CompareTo(key) <= 0) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }

    private (TKey Min, TKey Max)? VerifyNode(
        Node node,
        bool isRoot,
        int depth,
        ref int expectedDepth,
        List<LeafNode> leaves)
    {
        if (!isRoot && node.Keys.Count < _minKeys)
            throw new InvalidOperationException($"Underflow pada depth {depth}: {node.Keys.Count} < {_minKeys}");
        if (node.Keys.Count > _maxKeys)
            throw new InvalidOperationException($"Overflow pada depth {depth}: {node.Keys.Count} > {_maxKeys}");

        for (int i = 1; i < node.Keys.Count; i++)
        {
            if (node.Keys[i - 1].CompareTo(node.Keys[i]) >= 0)
                throw new InvalidOperationException("Kunci dalam node tidak terurut ketat");
        }

        if (node is LeafNode leaf)
        {
            if (leaf.Keys.Count != leaf.Values.Count)
                throw new InvalidOperationException("Leaf Keys & Values tidak sinkron");
            if (expectedDepth == -1) expectedDepth = depth;
            else if (depth != expectedDepth)
                throw new InvalidOperationException($"Kedalaman leaf tidak seragam: {depth} != {expectedDepth}");
            leaves.Add(leaf);
            return leaf.Keys.Count == 0 ? null : (leaf.Keys[0], leaf.Keys[^1]);
        }

        var internalNode = (InternalNode)node;
        if (internalNode.Children.Count != internalNode.Keys.Count + 1)
            throw new InvalidOperationException("Jumlah Children != Keys + 1");

        TKey? overallMin = default;
        TKey? overallMax = default;
        bool hasAny = false;

        for (int i = 0; i < internalNode.Children.Count; i++)
        {
            var bounds = VerifyNode(internalNode.Children[i], isRoot: false, depth + 1, ref expectedDepth, leaves);
            if (bounds is null)
                throw new InvalidOperationException("Child tidak boleh kosong");
            if (!hasAny)
            {
                overallMin = bounds.Value.Min;
                hasAny = true;
            }
            overallMax = bounds.Value.Max;

            if (i > 0 && internalNode.Keys[i - 1].CompareTo(bounds.Value.Min) > 0)
                throw new InvalidOperationException("Separator key > min(right child)");
            if (i < internalNode.Keys.Count && bounds.Value.Max.CompareTo(internalNode.Keys[i]) >= 0)
                throw new InvalidOperationException("max(left child) >= separator key");
        }
        return (overallMin!, overallMax!);
    }
}
