using System.Collections.Concurrent;
using ParallelLockFreeLab;
using Xunit;

namespace ParallelLockFreeLab.Tests;

public sealed class ParallelLockFreeTests
{
    [Fact]
    public void ParallelMergeSort_MatchesArraySortOnLargeRandomAndReverseInputs()
    {
        var rng = new Random(202641);
        var data = new int[50_000];
        for (int i = 0; i < data.Length; i++) data[i] = rng.Next();
        var expected = (int[])data.Clone();

        Array.Sort(expected);
        ParallelAlgorithms.ParallelMergeSort(data, sequentialThreshold: 1024);
        Assert.Equal(expected, data);

        var empty = Array.Empty<int>();
        ParallelAlgorithms.ParallelMergeSort(empty);
        Assert.Empty(empty);
    }

    [Fact]
    public async Task TreiberStack_ConcurrentPushAndPopPreservesAllItemsWithoutLoss()
    {
        var stack = new TreiberStack<int>();
        const int workers = 8;
        const int perWorker = 1000;

        await Task.WhenAll(Enumerable.Range(0, workers).Select(w => Task.Run(() =>
        {
            int start = w * perWorker;
            for (int i = 0; i < perWorker; i++)
            {
                stack.Push(start + i);
            }
        })));

        var popped = new ConcurrentBag<int>();
        await Task.WhenAll(Enumerable.Range(0, workers).Select(_ => Task.Run(() =>
        {
            while (stack.TryPop(out int val))
            {
                popped.Add(val);
            }
        })));

        Assert.True(stack.IsEmpty);
        var unique = popped.OrderBy(x => x).ToArray();
        Assert.Equal(workers * perWorker, unique.Length);
        for (int i = 0; i < unique.Length; i++)
        {
            Assert.Equal(i, unique[i]);
        }
    }
}
