namespace MiniStorage;

/// <summary>
/// Page Index berbasis B+Tree (minimum degree t >= 2) dengan leaf linked chain
/// untuk RangeScan berurutan pada Storage Engine M2.
/// </summary>
public sealed class BPlusTreePageIndex
{
    private abstract class Node
    {
        public readonly List<string> Keys = [];
    }

    private sealed class LeafNode : Node
    {
        public readonly List<byte[]> Values = [];
        public LeafNode? Next;
    }

    private sealed class InternalNode : Node
    {
        public readonly List<Node> Children = [];
    }

    private readonly int _maxKeys;
    private readonly int _minKeys;
    private Node _root = new LeafNode();

    public int Count { get; private set; }

    public int Height
    {
        get
        {
            if (Count == 0) return 0;
            int h = 1;
            var curr = _root;
            while (curr is InternalNode intNode)
            {
                h++;
                curr = intNode.Children[0];
            }
            return h;
        }
    }

    public BPlusTreePageIndex(int minDegree = 4)
    {
        if (minDegree < 2)
            throw new ArgumentOutOfRangeException(nameof(minDegree));
        _maxKeys = 2 * minDegree - 1;
        _minKeys = minDegree - 1;
    }

    public bool TryGet(string key, out byte[] value)
    {
        var leaf = FindLeaf(key);
        int idx = LowerBound(leaf.Keys, key);
        if (idx < leaf.Keys.Count && string.CompareOrdinal(leaf.Keys[idx], key) == 0)
        {
            value = leaf.Values[idx].ToArray();
            return true;
        }
        value = [];
        return false;
    }

    public void Put(string key, byte[] value)
    {
        var split = Insert(_root, key, value.ToArray());
        if (split is not null)
        {
            var newRoot = new InternalNode();
            newRoot.Keys.Add(split.Value.PromotedKey);
            newRoot.Children.Add(_root);
            newRoot.Children.Add(split.Value.RightNode);
            _root = newRoot;
        }
    }

    public bool Remove(string key)
    {
        bool removed = Remove(_root, key);
        if (_root is InternalNode rootInternal && rootInternal.Keys.Count == 0)
        {
            _root = rootInternal.Children[0];
        }
        return removed;
    }

    public List<KeyValuePair<string, byte[]>> RangeScan(string startKey, string endKey)
    {
        var result = new List<KeyValuePair<string, byte[]>>();
        if (string.CompareOrdinal(startKey, endKey) > 0 || Count == 0)
            return result;

        var leaf = FindLeaf(startKey);
        int idx = LowerBound(leaf.Keys, startKey);
        while (leaf is not null)
        {
            for (; idx < leaf.Keys.Count; idx++)
            {
                string k = leaf.Keys[idx];
                if (string.CompareOrdinal(k, endKey) > 0)
                    return result;
                result.Add(new KeyValuePair<string, byte[]>(k, leaf.Values[idx].ToArray()));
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
        VerifyNode(_root, isRoot: true, 0, ref expectedDepth, leaves);
        int seen = 0;
        for (int i = 0; i < leaves.Count; i++)
        {
            seen += leaves[i].Keys.Count;
            if (i + 1 < leaves.Count && !ReferenceEquals(leaves[i].Next, leaves[i + 1]))
                throw new InvalidOperationException("BPlusTreePageIndex leaf chain terputus");
        }
        if (seen != Count)
            throw new InvalidOperationException($"BPlusTreePageIndex Count mismatch: {seen} != {Count}");
    }

    private LeafNode FindLeaf(string key)
    {
        var curr = _root;
        while (curr is InternalNode intNode)
        {
            int idx = UpperBound(intNode.Keys, key);
            curr = intNode.Children[idx];
        }
        return (LeafNode)curr;
    }

    private readonly record struct SplitResult(string PromotedKey, Node RightNode);

    private SplitResult? Insert(Node node, string key, byte[] value)
    {
        if (node is LeafNode leaf)
        {
            int idx = LowerBound(leaf.Keys, key);
            if (idx < leaf.Keys.Count && string.CompareOrdinal(leaf.Keys[idx], key) == 0)
            {
                leaf.Values[idx] = value;
                return null;
            }
            leaf.Keys.Insert(idx, key);
            leaf.Values.Insert(idx, value);
            Count++;

            if (leaf.Keys.Count <= _maxKeys) return null;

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

        var intNode = (InternalNode)node;
        int childIdx = UpperBound(intNode.Keys, key);
        var childSplit = Insert(intNode.Children[childIdx], key, value);
        if (childSplit is null) return null;

        intNode.Keys.Insert(childIdx, childSplit.Value.PromotedKey);
        intNode.Children.Insert(childIdx + 1, childSplit.Value.RightNode);
        if (intNode.Keys.Count <= _maxKeys) return null;

        int midIdx = intNode.Keys.Count / 2;
        string promoted = intNode.Keys[midIdx];
        var rightInt = new InternalNode();
        rightInt.Keys.AddRange(intNode.Keys.GetRange(midIdx + 1, intNode.Keys.Count - midIdx - 1));
        rightInt.Children.AddRange(intNode.Children.GetRange(midIdx + 1, intNode.Children.Count - midIdx - 1));
        intNode.Keys.RemoveRange(midIdx, intNode.Keys.Count - midIdx);
        intNode.Children.RemoveRange(midIdx + 1, intNode.Children.Count - midIdx - 1);
        return new SplitResult(promoted, rightInt);
    }

    private bool Remove(Node node, string key)
    {
        if (node is LeafNode leaf)
        {
            int idx = LowerBound(leaf.Keys, key);
            if (idx >= leaf.Keys.Count || string.CompareOrdinal(leaf.Keys[idx], key) != 0)
                return false;
            leaf.Keys.RemoveAt(idx);
            leaf.Values.RemoveAt(idx);
            Count--;
            return true;
        }

        var intNode = (InternalNode)node;
        int childIdx = UpperBound(intNode.Keys, key);
        if (!Remove(intNode.Children[childIdx], key)) return false;

        if (intNode.Children[childIdx].Keys.Count < _minKeys)
        {
            RebalanceChild(intNode, childIdx);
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
        if (child is LeafNode lc && left is LeafNode ll)
        {
            int last = ll.Keys.Count - 1;
            lc.Keys.Insert(0, ll.Keys[last]);
            lc.Values.Insert(0, ll.Values[last]);
            ll.Keys.RemoveAt(last);
            ll.Values.RemoveAt(last);
            parent.Keys[childIdx - 1] = lc.Keys[0];
        }
        else
        {
            var ic = (InternalNode)child;
            var il = (InternalNode)left;
            int lk = il.Keys.Count - 1;
            int lch = il.Children.Count - 1;
            ic.Keys.Insert(0, parent.Keys[childIdx - 1]);
            ic.Children.Insert(0, il.Children[lch]);
            parent.Keys[childIdx - 1] = il.Keys[lk];
            il.Keys.RemoveAt(lk);
            il.Children.RemoveAt(lch);
        }
    }

    private static void BorrowFromRight(InternalNode parent, int childIdx)
    {
        var child = parent.Children[childIdx];
        var right = parent.Children[childIdx + 1];
        if (child is LeafNode lc && right is LeafNode lr)
        {
            lc.Keys.Add(lr.Keys[0]);
            lc.Values.Add(lr.Values[0]);
            lr.Keys.RemoveAt(0);
            lr.Values.RemoveAt(0);
            parent.Keys[childIdx] = lr.Keys[0];
        }
        else
        {
            var ic = (InternalNode)child;
            var ir = (InternalNode)right;
            ic.Keys.Add(parent.Keys[childIdx]);
            ic.Children.Add(ir.Children[0]);
            parent.Keys[childIdx] = ir.Keys[0];
            ir.Keys.RemoveAt(0);
            ir.Children.RemoveAt(0);
        }
    }

    private static void MergeChildren(InternalNode parent, int leftIdx)
    {
        var left = parent.Children[leftIdx];
        var right = parent.Children[leftIdx + 1];
        if (left is LeafNode ll && right is LeafNode lr)
        {
            ll.Keys.AddRange(lr.Keys);
            ll.Values.AddRange(lr.Values);
            ll.Next = lr.Next;
        }
        else
        {
            var il = (InternalNode)left;
            var ir = (InternalNode)right;
            il.Keys.Add(parent.Keys[leftIdx]);
            il.Keys.AddRange(ir.Keys);
            il.Children.AddRange(ir.Children);
        }
        parent.Keys.RemoveAt(leftIdx);
        parent.Children.RemoveAt(leftIdx + 1);
    }

    private static int LowerBound(List<string> keys, string key)
    {
        int lo = 0, hi = keys.Count;
        while (lo < hi)
        {
            int mid = lo + ((hi - lo) >>> 1);
            if (string.CompareOrdinal(keys[mid], key) < 0) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }

    private static int UpperBound(List<string> keys, string key)
    {
        int lo = 0, hi = keys.Count;
        while (lo < hi)
        {
            int mid = lo + ((hi - lo) >>> 1);
            if (string.CompareOrdinal(keys[mid], key) <= 0) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }

    private (string Min, string Max)? VerifyNode(
        Node node,
        bool isRoot,
        int depth,
        ref int expectedDepth,
        List<LeafNode> leaves)
    {
        if (!isRoot && node.Keys.Count < _minKeys)
            throw new InvalidOperationException("Underflow BPlusTreePageIndex");
        if (node.Keys.Count > _maxKeys)
            throw new InvalidOperationException("Overflow BPlusTreePageIndex");

        if (node is LeafNode leaf)
        {
            if (expectedDepth == -1) expectedDepth = depth;
            else if (depth != expectedDepth)
                throw new InvalidOperationException("Kedalaman leaf BPlusTreePageIndex tidak seragam");
            leaves.Add(leaf);
            return leaf.Keys.Count == 0 ? null : (leaf.Keys[0], leaf.Keys[^1]);
        }

        var intNode = (InternalNode)node;
        string? min = null, max = null;
        for (int i = 0; i < intNode.Children.Count; i++)
        {
            var b = VerifyNode(intNode.Children[i], isRoot: false, depth + 1, ref expectedDepth, leaves);
            if (b is null) throw new InvalidOperationException("Child kosong");
            min ??= b.Value.Min;
            max = b.Value.Max;
            if (i > 0 && string.CompareOrdinal(intNode.Keys[i - 1], b.Value.Min) > 0)
                throw new InvalidOperationException("Separator key > min(right)");
            if (i < intNode.Keys.Count && string.CompareOrdinal(b.Value.Max, intNode.Keys[i]) >= 0)
                throw new InvalidOperationException("max(left) >= separator key");
        }
        return (min!, max!);
    }
}
