using MemoryModel;
using Xunit;

namespace MemoryModel.Tests;

public class MemoryModelTests
{
    [Fact]
    public void Point3DStruct_ShouldHaveExactContiguousSize()
    {
        Assert.Equal(24, DataLayouts.SizeOfPointStruct());
    }

    [Fact]
    public void ContiguousAndClassArrays_ShouldProduceIdenticalSum()
    {
        const int n = 1000;
        var structs = new Point3D[n];
        var classes = new Point3DClass[n];
        for (int i = 0; i < n; i++)
        {
            structs[i] = new Point3D(i, i * 2, i * 0.5);
            classes[i] = new Point3DClass(i, i * 2, i * 0.5);
        }

        double s1 = DataLayouts.SumZContiguous(structs);
        double s2 = DataLayouts.SumZClassArray(classes);
        Assert.Equal(s2, s1, precision: 6);
    }

    [Fact]
    public void ParseAndSumCsvZeroAlloc_ShouldAllocateZeroHeapBytes()
    {
        const string csv = "10, 20, 30, 40, 50";
        // Warm-up JIT sekali sebelum mengukur alokasi thread
        _ = DataLayouts.ParseAndSumCsvZeroAlloc(csv.AsSpan());

        long before = GC.GetAllocatedBytesForCurrentThread();
        long sum = DataLayouts.ParseAndSumCsvZeroAlloc(csv.AsSpan());
        long after = GC.GetAllocatedBytesForCurrentThread();

        Assert.Equal(150, sum);
        Assert.Equal(0, after - before);
    }

    [Fact]
    public void Exercises_ReverseAndCountTokens_ShouldWorkCorrectly()
    {
        Span<int> arr = stackalloc int[] { 1, 2, 3, 4, 5 };
        Exercises.ReverseInPlace(arr);
        Assert.Equal([5, 4, 3, 2, 1], arr.ToArray());

        long before = GC.GetAllocatedBytesForCurrentThread();
        int tokens = Exercises.CountTokensZeroAlloc("  alpha ; beta ; ; gamma ".AsSpan(), ';');
        long after = GC.GetAllocatedBytesForCurrentThread();

        Assert.Equal(3, tokens);
        Assert.Equal(0, after - before);
    }
}
