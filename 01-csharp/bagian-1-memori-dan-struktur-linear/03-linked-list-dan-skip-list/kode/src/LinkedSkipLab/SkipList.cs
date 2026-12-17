namespace LinkedSkipLab;

/// <summary>
/// Skip List probabilistik dengan p = 0.5 untuk pencarian, upsert, hapus, dan range scan O(log n) ekspektasi.
/// </summary>
public sealed class SkipList<TKey, TValue> where TKey : IComparable<TKey>
{
    private const int MaxLevel = 16;

    private sealed class SkipNode(TKey key, TValue value, int level)
    {
        public TKey Key { get; } = key;
        public TValue Value { get; set; } = value;
        public SkipNode?[] Forward { get; } = new SkipNode?[level];
    }

    private readonly SkipNode _head = new(default!, default!, MaxLevel);
    private readonly Random _rng;
    private int _currentLevel = 1;

    public int Count { get; private set; }
    public int LastSearchSteps { get; private set; }

    public SkipList(int seed = 103)
    {
        _rng = new Random(seed);
    }

    private int RandomLevel()
    {
        int lvl = 1;
        while (lvl < MaxLevel && (_rng.Next() & 1) == 0)
        {
            lvl++;
        }
        return lvl;
    }

    public bool TryGet(TKey key, out TValue value)
    {
        int steps = 0;
        var curr = _head;
        for (int i = _currentLevel - 1; i >= 0; i--)
        {
            while (curr.Forward[i] is { } next && next.Key.CompareTo(key) < 0)
            {
                curr = next;
                steps++;
            }
        }
        curr = curr.Forward[0];
        steps++;
        LastSearchSteps = steps;

        if (curr is not null && curr.Key.CompareTo(key) == 0)
        {
            value = curr.Value;
            return true;
        }
        value = default!;
        return false;
    }

    public void Upsert(TKey key, TValue value)
    {
        var update = new SkipNode[MaxLevel];
        var curr = _head;
        for (int i = _currentLevel - 1; i >= 0; i--)
        {
            while (curr.Forward[i] is { } next && next.Key.CompareTo(key) < 0)
            {
                curr = next;
            }
            update[i] = curr;
        }

        curr = curr.Forward[0];
        if (curr is not null && curr.Key.CompareTo(key) == 0)
        {
            curr.Value = value;
            return;
        }

        int newLevel = RandomLevel();
        if (newLevel > _currentLevel)
        {
            for (int i = _currentLevel; i < newLevel; i++)
            {
                update[i] = _head;
            }
            _currentLevel = newLevel;
        }

        var node = new SkipNode(key, value, newLevel);
        for (int i = 0; i < newLevel; i++)
        {
            node.Forward[i] = update[i].Forward[i];
            update[i].Forward[i] = node;
        }
        Count++;
    }

    public bool Remove(TKey key)
    {
        var update = new SkipNode[MaxLevel];
        var curr = _head;
        for (int i = _currentLevel - 1; i >= 0; i--)
        {
            while (curr.Forward[i] is { } next && next.Key.CompareTo(key) < 0)
            {
                curr = next;
            }
            update[i] = curr;
        }

        curr = curr.Forward[0];
        if (curr is null || curr.Key.CompareTo(key) != 0) return false;

        for (int i = 0; i < _currentLevel; i++)
        {
            if (update[i].Forward[i] != curr) break;
            update[i].Forward[i] = curr.Forward[i];
        }

        while (_currentLevel > 1 && _head.Forward[_currentLevel - 1] is null)
        {
            _currentLevel--;
        }
        Count--;
        return true;
    }

    public List<(TKey Key, TValue Value)> RangeQuery(TKey minInclusive, TKey maxInclusive)
    {
        var result = new List<(TKey, TValue)>();
        var curr = _head;
        for (int i = _currentLevel - 1; i >= 0; i--)
        {
            while (curr.Forward[i] is { } next && next.Key.CompareTo(minInclusive) < 0)
            {
                curr = next;
            }
        }
        curr = curr.Forward[0];
        while (curr is not null && curr.Key.CompareTo(maxInclusive) <= 0)
        {
            result.Add((curr.Key, curr.Value));
            curr = curr.Forward[0];
        }
        return result;
    }

    public void AssertInvariants()
    {
        // Level 0 harus terurut ketat dan berjumlah tepat Count
        int count0 = 0;
        var baseSet = new HashSet<SkipNode>();
        var curr = _head.Forward[0];
        SkipNode? prev = null;
        while (curr is not null)
        {
            if (prev is not null && prev.Key.CompareTo(curr.Key) >= 0)
                throw new InvalidOperationException("Level 0 SkipList tidak terurut ketat.");
            baseSet.Add(curr);
            count0++;
            prev = curr;
            curr = curr.Forward[0];
        }
        if (count0 != Count)
            throw new InvalidOperationException($"Level 0 count {count0} != Count {Count}.");

        // Setiap level > 0 harus terurut ketat dan merupakan subset dari level 0
        for (int lvl = 1; lvl < _currentLevel; lvl++)
        {
            var c = _head.Forward[lvl];
            SkipNode? p = null;
            while (c is not null)
            {
                if (!baseSet.Contains(c))
                    throw new InvalidOperationException($"Node di level {lvl} tidak ada di level 0.");
                if (p is not null && p.Key.CompareTo(c.Key) >= 0)
                    throw new InvalidOperationException($"Level {lvl} tidak terurut ketat.");
                p = c;
                c = c.Forward[lvl];
            }
        }
    }
}
