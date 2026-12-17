using DynamicArrayLab;
using Xunit;

namespace DynamicArrayLab.Tests;

public class DynamicArrayTests
{
    [Fact]
    public void PushBack_ShouldSatisfyPotentialMethodCopyBound()
    {
        var arr = new DynamicArray<int>();
        const int n = 10_000;
        for (int i = 0; i < n; i++)
        {
            arr.PushBack(i);
            arr.AssertInvariants();
        }

        Assert.Equal(n, arr.Count);
        // Pada doubling murni, total copy <= 2*n (bahkan < Capacity <= 2*n)
        Assert.True(arr.TotalElementCopies <= 2L * n,
            $"TotalElementCopies {arr.TotalElementCopies} melebihi batas amortized 2n ({2L * n}).");
    }

    [Fact]
    public void RandomMutations_ShouldMatchListOracleAndPreserveInvariants()
    {
        var rng = new Random(42);
        var arr = new DynamicArray<int>();
        var oracle = new List<int>();

        for (int step = 0; step < 5_000; step++)
        {
            int op = rng.Next(100);
            if (op < 55 || oracle.Count == 0)
            {
                int val = rng.Next(10_000);
                arr.PushBack(val);
                oracle.Add(val);
            }
            else if (op < 85)
            {
                int actual = arr.PopBack();
                int expected = oracle[^1];
                oracle.RemoveAt(oracle.Count - 1);
                Assert.Equal(expected, actual);
            }
            else if (op < 93)
            {
                int idx = rng.Next(oracle.Count + 1);
                int val = rng.Next(10_000);
                arr.InsertAt(idx, val);
                oracle.Insert(idx, val);
            }
            else
            {
                int idx = rng.Next(oracle.Count);
                int actual = arr.RemoveAt(idx);
                int expected = oracle[idx];
                oracle.RemoveAt(idx);
                Assert.Equal(expected, actual);
            }

            arr.AssertInvariants();
            Assert.Equal(oracle.Count, arr.Count);
        }

        for (int i = 0; i < oracle.Count; i++)
        {
            Assert.Equal(oracle[i], arr[i]);
        }
    }

    [Fact]
    public void AlternatingPushPopAtHalfCapacity_ShouldNotThrash()
    {
        var arr = new DynamicArray<int>();
        for (int i = 0; i < 64; i++) arr.PushBack(i); // penuh di 64
        arr.PushBack(64); // resize ke 128, Count = 65
        long copiesBefore = arr.TotalElementCopies;
        long resizesBefore = arr.ResizeCount;

        for (int i = 0; i < 1_000; i++)
        {
            arr.PopBack();   // Count = 64 (> 128/4) -> tidak shrink
            arr.PushBack(i); // Count = 65 (< 128) -> tidak expand
        }

        Assert.Equal(resizesBefore, arr.ResizeCount);
        Assert.Equal(copiesBefore, arr.TotalElementCopies);
    }

    [Fact]
    public void TrimExcess_ShouldShrinkCapacityToCount()
    {
        var arr = new DynamicArray<int>();
        for (int i = 0; i < 100; i++) arr.PushBack(i);
        for (int i = 0; i < 70; i++) arr.PopBack();

        arr.TrimExcess();
        Assert.Equal(30, arr.Count);
        Assert.Equal(30, arr.Capacity);
    }
}
