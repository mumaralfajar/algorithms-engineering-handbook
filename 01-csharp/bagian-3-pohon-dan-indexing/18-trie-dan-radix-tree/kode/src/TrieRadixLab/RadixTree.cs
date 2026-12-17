namespace TrieRadixLab;

/// <summary>
/// Compressed Radix Tree (Patricia Trie) dengan kompresi edge string,
/// pemecahan edge saat insert, dan penggabungan kembali saat delete.
/// </summary>
public sealed class RadixTree<TValue>
{
    private sealed class Node
    {
        public string Edge;
        public readonly Dictionary<char, Node> Children = new();
        public bool IsTerminal;
        public TValue Value = default!;

        public Node(string edge)
        {
            Edge = edge;
        }
    }

    private readonly Node _root = new(string.Empty);
    public int Count { get; private set; }

    public void Put(string key, TValue value)
    {
        ArgumentNullException.ThrowIfNull(key);
        var curr = _root;
        int offset = 0;

        while (offset < key.Length)
        {
            char first = key[offset];
            if (!curr.Children.TryGetValue(first, out var child))
            {
                var leaf = new Node(key[offset..])
                {
                    IsTerminal = true,
                    Value = value
                };
                curr.Children[first] = leaf;
                Count++;
                return;
            }

            int common = CommonPrefixLength(key, offset, child.Edge);
            if (common < child.Edge.Length)
            {
                // Pecah edge child menjadi [0..common] dan [common..]
                var splitNode = new Node(child.Edge[..common]);
                child.Edge = child.Edge[common..];
                splitNode.Children[child.Edge[0]] = child;
                curr.Children[first] = splitNode;
                curr = splitNode;
                offset += common;
            }
            else
            {
                curr = child;
                offset += common;
            }
        }

        if (!curr.IsTerminal)
        {
            curr.IsTerminal = true;
            Count++;
        }
        curr.Value = value;
    }

    public bool TryGet(string key, out TValue value)
    {
        ArgumentNullException.ThrowIfNull(key);
        var node = FindExactNode(key);
        if (node is not null && node.IsTerminal)
        {
            value = node.Value;
            return true;
        }
        value = default!;
        return false;
    }

    public bool Remove(string key)
    {
        ArgumentNullException.ThrowIfNull(key);
        bool removed = false;
        Remove(_root, key, 0, ref removed);
        return removed;
    }

    public List<KeyValuePair<string, TValue>> StartsWith(string prefix)
    {
        ArgumentNullException.ThrowIfNull(prefix);
        var curr = _root;
        int offset = 0;
        var built = string.Empty;

        while (offset < prefix.Length)
        {
            char first = prefix[offset];
            if (!curr.Children.TryGetValue(first, out var child))
                return [];

            int common = CommonPrefixLength(prefix, offset, child.Edge);
            built += child.Edge;
            if (common < child.Edge.Length)
            {
                if (offset + common == prefix.Length)
                {
                    curr = child;
                    break;
                }
                return [];
            }
            curr = child;
            offset += common;
        }

        var results = new List<KeyValuePair<string, TValue>>();
        Collect(curr, built, results);
        return results;
    }

    public void AssertInvariants()
    {
        int terminals = VerifyNode(_root, isRoot: true);
        if (terminals != Count)
            throw new InvalidOperationException($"Invariant Count gagal: {terminals} != {Count}");
    }

    private Node? FindExactNode(string key)
    {
        var curr = _root;
        int offset = 0;
        while (offset < key.Length)
        {
            char first = key[offset];
            if (!curr.Children.TryGetValue(first, out var child))
                return null;
            int common = CommonPrefixLength(key, offset, child.Edge);
            if (common < child.Edge.Length)
                return null;
            curr = child;
            offset += common;
        }
        return curr;
    }

    private bool Remove(Node node, string key, int offset, ref bool removed)
    {
        if (offset == key.Length)
        {
            if (!node.IsTerminal) return false;
            node.IsTerminal = false;
            node.Value = default!;
            removed = true;
            Count--;
            return true;
        }

        char first = key[offset];
        if (!node.Children.TryGetValue(first, out var child))
            return false;

        int common = CommonPrefixLength(key, offset, child.Edge);
        if (common < child.Edge.Length)
            return false;

        if (!Remove(child, key, offset + common, ref removed))
            return false;

        if (!child.IsTerminal && child.Children.Count == 0)
        {
            node.Children.Remove(first);
        }
        else if (!child.IsTerminal && child.Children.Count == 1)
        {
            // Gabungkan kembali edge node non-terminal beranak tunggal
            var onlyChild = child.Children.Values.First();
            onlyChild.Edge = child.Edge + onlyChild.Edge;
            node.Children[first] = onlyChild;
        }
        return true;
    }

    private static int CommonPrefixLength(string key, int offset, string edge)
    {
        int max = Math.Min(key.Length - offset, edge.Length);
        int i = 0;
        while (i < max && key[offset + i] == edge[i]) i++;
        return i;
    }

    private static void Collect(Node node, string current, List<KeyValuePair<string, TValue>> results)
    {
        if (node.IsTerminal)
        {
            results.Add(new KeyValuePair<string, TValue>(current, node.Value));
        }
        foreach (var kv in node.Children.OrderBy(c => c.Key))
        {
            Collect(kv.Value, current + kv.Value.Edge, results);
        }
    }

    private static int VerifyNode(Node node, bool isRoot)
    {
        if (!isRoot)
        {
            if (string.IsNullOrEmpty(node.Edge))
                throw new InvalidOperationException("Node non-root tidak boleh memiliki edge kosong");
            if (!node.IsTerminal && node.Children.Count <= 1)
                throw new InvalidOperationException($"Node non-terminal '{node.Edge}' harus punya >= 2 anak");
        }
        int sum = node.IsTerminal ? 1 : 0;
        foreach (var kv in node.Children)
        {
            if (kv.Value.Edge[0] != kv.Key)
                throw new InvalidOperationException("Kunci dictionary tidak cocok dengan karakter pertama edge");
            sum += VerifyNode(kv.Value, isRoot: false);
        }
        return sum;
    }
}
