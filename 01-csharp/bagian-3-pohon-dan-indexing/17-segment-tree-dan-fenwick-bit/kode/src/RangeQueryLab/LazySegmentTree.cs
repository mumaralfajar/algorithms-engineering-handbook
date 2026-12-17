namespace RangeQueryLab;

/// <summary>
/// Segment Tree dengan Lazy Propagation untuk Range Add, Range Sum, dan Range Max dalam O(log n).
/// </summary>
public sealed class LazySegmentTree
{
    private readonly int _n;
    private readonly long[] _sum;
    private readonly long[] _max;
    private readonly long[] _lazy;

    public int Length => _n;

    public LazySegmentTree(ReadOnlySpan<long> initial)
    {
        if (initial.Length == 0)
            throw new ArgumentException("Array awal tidak boleh kosong", nameof(initial));
        _n = initial.Length;
        _sum = new long[4 * _n];
        _max = new long[4 * _n];
        _lazy = new long[4 * _n];
        Build(1, 0, _n - 1, initial);
    }

    public void RangeAdd(int left, int right, long delta)
    {
        ValidateRange(left, right);
        RangeAdd(1, 0, _n - 1, left, right, delta);
    }

    public long QuerySum(int left, int right)
    {
        ValidateRange(left, right);
        return QuerySum(1, 0, _n - 1, left, right);
    }

    public long QueryMax(int left, int right)
    {
        ValidateRange(left, right);
        return QueryMax(1, 0, _n - 1, left, right);
    }

    private void Build(int node, int start, int end, ReadOnlySpan<long> initial)
    {
        if (start == end)
        {
            _sum[node] = initial[start];
            _max[node] = initial[start];
            return;
        }
        int mid = start + ((end - start) >>> 1);
        Build(node * 2, start, mid, initial);
        Build(node * 2 + 1, mid + 1, end, initial);
        Pull(node);
    }

    private void Apply(int node, int start, int end, long delta)
    {
        _sum[node] += delta * (end - start + 1);
        _max[node] += delta;
        _lazy[node] += delta;
    }

    private void Push(int node, int start, int end)
    {
        long tag = _lazy[node];
        if (tag == 0 || start == end) return;
        int mid = start + ((end - start) >>> 1);
        Apply(node * 2, start, mid, tag);
        Apply(node * 2 + 1, mid + 1, end, tag);
        _lazy[node] = 0;
    }

    private void Pull(int node)
    {
        _sum[node] = _sum[node * 2] + _sum[node * 2 + 1];
        _max[node] = Math.Max(_max[node * 2], _max[node * 2 + 1]);
    }

    private void RangeAdd(int node, int start, int end, int ql, int qr, long delta)
    {
        if (ql <= start && end <= qr)
        {
            Apply(node, start, end, delta);
            return;
        }
        Push(node, start, end);
        int mid = start + ((end - start) >>> 1);
        if (ql <= mid) RangeAdd(node * 2, start, mid, ql, qr, delta);
        if (qr > mid) RangeAdd(node * 2 + 1, mid + 1, end, ql, qr, delta);
        Pull(node);
    }

    private long QuerySum(int node, int start, int end, int ql, int qr)
    {
        if (ql <= start && end <= qr) return _sum[node];
        Push(node, start, end);
        int mid = start + ((end - start) >>> 1);
        long res = 0;
        if (ql <= mid) res += QuerySum(node * 2, start, mid, ql, qr);
        if (qr > mid) res += QuerySum(node * 2 + 1, mid + 1, end, ql, qr);
        return res;
    }

    private long QueryMax(int node, int start, int end, int ql, int qr)
    {
        if (ql <= start && end <= qr) return _max[node];
        Push(node, start, end);
        int mid = start + ((end - start) >>> 1);
        long res = long.MinValue;
        if (ql <= mid) res = Math.Max(res, QueryMax(node * 2, start, mid, ql, qr));
        if (qr > mid) res = Math.Max(res, QueryMax(node * 2 + 1, mid + 1, end, ql, qr));
        return res;
    }

    private void ValidateRange(int left, int right)
    {
        if (left < 0 || right >= _n || left > right)
            throw new ArgumentOutOfRangeException(nameof(left), $"Rentang [{left}, {right}] tidak valid");
    }
}
