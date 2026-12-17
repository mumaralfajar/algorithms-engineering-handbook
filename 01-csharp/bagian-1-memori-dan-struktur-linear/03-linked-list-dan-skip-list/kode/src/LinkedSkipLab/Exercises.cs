namespace LinkedSkipLab;

public sealed class SinglyNode(int value, SinglyNode? next = null)
{
    public int Value { get; } = value;
    public SinglyNode? Next { get; set; } = next;
}

public static class Exercises
{
    /// <summary>
    /// Floyd Cycle Detection (Tortoise & Hare): mendeteksi apakah ada siklus dan mengembalikan node awal siklus.
    /// Waktu O(n), ruang O(1).
    /// </summary>
    public static SinglyNode? FindCycleStart(SinglyNode? head)
    {
        var slow = head;
        var fast = head;
        while (fast is not null && fast.Next is not null)
        {
            slow = slow!.Next;
            fast = fast.Next.Next;
            if (ReferenceEquals(slow, fast))
            {
                var entry = head;
                while (!ReferenceEquals(entry, slow))
                {
                    entry = entry!.Next;
                    slow = slow!.Next;
                }
                return entry;
            }
        }
        return null;
    }
}
