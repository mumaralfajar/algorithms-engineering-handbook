using LinearDequeLab;
using Xunit;

namespace LinearDequeLab.Tests;

public class LinearDequeTests
{
    [Fact]
    public void CircularDeque_RandomFuzz_ShouldMatchLinkedListOracle()
    {
        var rng = new Random(404);
        var deque = new CircularDeque<int>();
        var oracle = new LinkedList<int>();

        for (int step = 0; step < 4_000; step++)
        {
            int op = rng.Next(100);
            if (op < 30 || oracle.Count == 0)
            {
                int val = rng.Next(10_000);
                deque.PushFront(val);
                oracle.AddFirst(val);
            }
            else if (op < 60)
            {
                int val = rng.Next(10_000);
                deque.PushBack(val);
                oracle.AddLast(val);
            }
            else if (op < 80)
            {
                Assert.Equal(oracle.First!.Value, deque.PopFront());
                oracle.RemoveFirst();
            }
            else
            {
                Assert.Equal(oracle.Last!.Value, deque.PopBack());
                oracle.RemoveLast();
            }

            deque.AssertInvariants();
            Assert.Equal(oracle.Count, deque.Count);
        }
    }

    [Fact]
    public void MonotonicAlgorithms_ShouldMatchBruteForceOracle()
    {
        var rng = new Random(88);
        var arr = Enumerable.Range(0, 200).Select(_ => rng.Next(-50, 200)).ToArray();

        // 1. NextGreaterElements vs O(n^2)
        int[] expectedNge = new int[arr.Length];
        Array.Fill(expectedNge, -1);
        for (int i = 0; i < arr.Length; i++)
        {
            for (int j = i + 1; j < arr.Length; j++)
            {
                if (arr[j] > arr[i]) { expectedNge[i] = arr[j]; break; }
            }
        }
        Assert.Equal(expectedNge, MonotonicAlgorithms.NextGreaterElements(arr));

        // 2. SlidingWindowMaximum vs O(n*k)
        const int k = 13;
        int[] expectedSwm = new int[arr.Length - k + 1];
        for (int i = 0; i <= arr.Length - k; i++)
        {
            expectedSwm[i] = arr.Skip(i).Take(k).Max();
        }
        Assert.Equal(expectedSwm, MonotonicAlgorithms.SlidingWindowMaximum(arr, k));

        // 3. LargestRectangleInHistogram vs O(n^2)
        var nonNeg = arr.Select(Math.Abs).ToArray();
        long expectedRect = 0;
        for (int i = 0; i < nonNeg.Length; i++)
        {
            int minH = nonNeg[i];
            for (int j = i; j < nonNeg.Length; j++)
            {
                minH = Math.Min(minH, nonNeg[j]);
                expectedRect = Math.Max(expectedRect, (long)minH * (j - i + 1));
            }
        }
        Assert.Equal(expectedRect, MonotonicAlgorithms.LargestRectangleInHistogram(nonNeg));
    }
}
