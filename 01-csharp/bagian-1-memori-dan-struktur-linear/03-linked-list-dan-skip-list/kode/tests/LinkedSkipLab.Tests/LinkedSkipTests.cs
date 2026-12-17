using LinkedSkipLab;
using Xunit;

namespace LinkedSkipLab.Tests;

public class LinkedSkipTests
{
    [Fact]
    public void DoublyLinkedList_SentinelOperations_ShouldPreserveInvariants()
    {
        var list = new DoublyLinkedList<string>();
        var a = list.AddLast("A");
        var b = list.AddLast("B");
        var c = list.AddLast("C");
        list.AssertInvariants();

        list.MoveToFront(c);
        list.AssertInvariants();
        Assert.Equal("B", list.RemoveLast());
        list.AssertInvariants();
        Assert.Equal("A", list.Remove(a));
        Assert.Equal("C", list.Remove(c));
        Assert.Equal(0, list.Count);
        list.AssertInvariants();
    }

    [Fact]
    public void SkipList_RandomFuzz_ShouldMatchSortedDictionaryOracle()
    {
        var rng = new Random(103);
        var skip = new SkipList<int, int>(seed: 103);
        var oracle = new SortedDictionary<int, int>();

        for (int step = 0; step < 3_000; step++)
        {
            int key = rng.Next(400);
            int op = rng.Next(100);
            if (op < 55)
            {
                int val = rng.Next(10_000);
                skip.Upsert(key, val);
                oracle[key] = val;
            }
            else if (op < 80)
            {
                bool actual = skip.Remove(key);
                bool expected = oracle.Remove(key);
                Assert.Equal(expected, actual);
            }
            else
            {
                bool actualHit = skip.TryGet(key, out int actualVal);
                bool expectedHit = oracle.TryGetValue(key, out int expectedVal);
                Assert.Equal(expectedHit, actualHit);
                if (expectedHit) Assert.Equal(expectedVal, actualVal);
            }

            if (step % 25 == 0) skip.AssertInvariants();
        }
        skip.AssertInvariants();

        var range = skip.RangeQuery(100, 150);
        var expectedRange = oracle.Where(kv => kv.Key is >= 100 and <= 150).Select(kv => (kv.Key, kv.Value)).ToList();
        Assert.Equal(expectedRange, range);
    }

    [Fact]
    public void SkipList_AverageSearchSteps_ShouldBeLogarithmic()
    {
        var skip = new SkipList<int, int>(seed: 99);
        const int n = 4096;
        for (int i = 0; i < n; i++) skip.Upsert(i, i);

        long totalSteps = 0;
        var rng = new Random(7);
        const int trials = 500;
        for (int t = 0; t < trials; t++)
        {
            Assert.True(skip.TryGet(rng.Next(n), out _));
            totalSteps += skip.LastSearchSteps;
        }
        double avgSteps = (double)totalSteps / trials;
        // Ekspektasi ~ 2 * log2(4096) = 24 langkah; beri margin aman < 48
        Assert.True(avgSteps < 48, $"Rata-rata langkah pencarian {avgSteps:F2} terlalu tinggi.");
    }

    [Fact]
    public void FloydCycleDetection_ShouldLocateExactCycleEntry()
    {
        var n1 = new SinglyNode(1);
        var n2 = new SinglyNode(2);
        var n3 = new SinglyNode(3);
        var n4 = new SinglyNode(4);
        var n5 = new SinglyNode(5);
        n1.Next = n2; n2.Next = n3; n3.Next = n4; n4.Next = n5; n5.Next = n3;

        Assert.Same(n3, Exercises.FindCycleStart(n1));

        n5.Next = null;
        Assert.Null(Exercises.FindCycleStart(n1));
    }
}
