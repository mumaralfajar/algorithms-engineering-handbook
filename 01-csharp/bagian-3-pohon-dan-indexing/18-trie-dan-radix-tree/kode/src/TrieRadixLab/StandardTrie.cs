namespace TrieRadixLab;

/// <summary>
/// Trie karakter standar dengan lookup O(L) untuk panjang kunci L.
/// </summary>
public sealed class StandardTrie<TValue>
{
    private sealed class Node
    {
        public readonly Dictionary<char, Node> Children = new();
        public bool IsTerminal;
        public TValue Value = default!;
    }

    private readonly Node _root = new();
    public int Count { get; private set; }

    public void Put(string key, TValue value)
    {
        ArgumentNullException.ThrowIfNull(key);
        var curr = _root;
        foreach (char ch in key)
        {
            if (!curr.Children.TryGetValue(ch, out var next))
            {
                next = new Node();
                curr.Children[ch] = next;
            }
            curr = next;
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
        var curr = _root;
        foreach (char ch in key)
        {
            if (!curr.Children.TryGetValue(ch, out var next))
            {
                value = default!;
                return false;
            }
            curr = next;
        }
        if (curr.IsTerminal)
        {
            value = curr.Value;
            return true;
        }
        value = default!;
        return false;
    }

    public List<KeyValuePair<string, TValue>> StartsWith(string prefix)
    {
        ArgumentNullException.ThrowIfNull(prefix);
        var curr = _root;
        foreach (char ch in prefix)
        {
            if (!curr.Children.TryGetValue(ch, out var next))
                return [];
            curr = next;
        }
        var results = new List<KeyValuePair<string, TValue>>();
        Collect(curr, prefix, results);
        return results;
    }

    private static void Collect(Node node, string current, List<KeyValuePair<string, TValue>> results)
    {
        if (node.IsTerminal)
        {
            results.Add(new KeyValuePair<string, TValue>(current, node.Value));
        }
        foreach (var kv in node.Children.OrderBy(c => c.Key))
        {
            Collect(kv.Value, current + kv.Key, results);
        }
    }
}
