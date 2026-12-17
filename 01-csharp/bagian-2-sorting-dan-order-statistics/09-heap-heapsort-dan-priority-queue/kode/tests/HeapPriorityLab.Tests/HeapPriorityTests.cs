using HeapPriorityLab;
using Xunit;

namespace HeapPriorityLab.Tests;

public class HeapPriorityTests
{
    [Theory]
    [InlineData(2)]
    [InlineData(4)]
    public void DaryMinHeap_RandomFuzz_ShouldMatchPriorityQueueOracle(int arity)
    {
        var rng = new Random(90 + arity);
        var heap = new DaryMinHeap<int>(arity);
        var oracle = new PriorityQueue<int, int>();

        for (int step = 0; step < 4_000; step++)
        {
            if (rng.Next(100) < 60 || oracle.Count == 0)
            {
                int val = rng.Next(-1000, 1000);
                heap.Push(val);
                oracle.Enqueue(val, val);
            }
            else
            {
                Assert.Equal(oracle.Dequeue(), heap.PopMin());
            }
            if (step % 50 == 0) heap.AssertInvariants();
        }
        heap.AssertInvariants();
    }

    [Fact]
    public void BuildHeapBottomUp_ShouldPopInSortedOrder()
    {
        var rng = new Random(99);
        int[] raw = Enumerable.Range(0, 500).Select(_ => rng.Next(10_000)).ToArray();
        var heap = new DaryMinHeap<int>(4, raw);
        heap.AssertInvariants();

        var popped = new int[raw.Length];
        for (int i = 0; i < popped.Length; i++) popped[i] = heap.PopMin();

        Array.Sort(raw);
        Assert.Equal(raw, popped);
    }

    [Fact]
    public void IndexedMinHeap_ShouldUpdatePriorityViaDecreaseKey()
    {
        var pq = new IndexedMinHeap();
        pq.PushOrDecrease(1, 50);
        pq.PushOrDecrease(2, 30);
        pq.PushOrDecrease(3, 40);
        pq.PushOrDecrease(1, 10); // decrease key 1 dari 50 -> 10

        Assert.Equal((1, 10L), pq.PopMin());
        Assert.Equal((2, 30L), pq.PopMin());
        Assert.Equal((3, 40L), pq.PopMin());
    }

    [Fact]
    public void HeapSort_ShouldMatchArraySortOracle()
    {
        var rng = new Random(91);
        int[] arr = Enumerable.Range(0, 400).Select(_ => rng.Next(-500, 500)).ToArray();
        int[] expected = arr.ToArray();
        Array.Sort(expected);

        HeapSort.SortInPlace(arr);
        Assert.Equal(expected, arr);
    }
}
