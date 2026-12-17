namespace ParallelLockFreeLab;

public static class ParallelAlgorithms
{
    public static void ParallelMergeSort(int[] array, int sequentialThreshold = 2048)
    {
        if (array.Length <= 1) return;
        var scratch = new int[array.Length];
        SortInternal(array, scratch, 0, array.Length, sequentialThreshold);
    }

    private static void SortInternal(
        int[] array, int[] scratch, int left, int right, int threshold)
    {
        int len = right - left;
        if (len <= 1) return;
        if (len <= threshold)
        {
            Array.Sort(array, left, len);
            return;
        }

        int mid = left + (len >> 1);
        Parallel.Invoke(
            () => SortInternal(array, scratch, left, mid, threshold),
            () => SortInternal(array, scratch, mid, right, threshold));

        Merge(array, scratch, left, mid, right);
    }

    private static void Merge(int[] array, int[] scratch, int left, int mid, int right)
    {
        int i = left;
        int j = mid;
        int k = left;
        while (i < mid && j < right)
        {
            scratch[k++] = array[i] <= array[j] ? array[i++] : array[j++];
        }
        while (i < mid) scratch[k++] = array[i++];
        while (j < right) scratch[k++] = array[j++];
        Array.Copy(scratch, left, array, left, right - left);
    }
}

/// <summary>
/// Treiber Lock-Free Stack menggunakan CAS loop (Interlocked.CompareExchange).
/// Aman di .NET karena Garbage Collector mencegah masalah ABA pada referensi node baru.
/// </summary>
public sealed class TreiberStack<T>
{
    private sealed class Node(T value, Node? next)
    {
        public readonly T Value = value;
        public Node? Next = next;
    }

    private Node? _head;

    public bool IsEmpty => Volatile.Read(ref _head) is null;

    public void Push(T value)
    {
        var newNode = new Node(value, null);
        while (true)
        {
            Node? currentHead = Volatile.Read(ref _head);
            newNode.Next = currentHead;
            if (ReferenceEquals(Interlocked.CompareExchange(ref _head, newNode, currentHead), currentHead))
            {
                return;
            }
        }
    }

    public bool TryPop(out T value)
    {
        while (true)
        {
            Node? currentHead = Volatile.Read(ref _head);
            if (currentHead is null)
            {
                value = default!;
                return false;
            }
            Node? next = currentHead.Next;
            if (ReferenceEquals(Interlocked.CompareExchange(ref _head, next, currentHead), currentHead))
            {
                value = currentHead.Value;
                return true;
            }
        }
    }
}
