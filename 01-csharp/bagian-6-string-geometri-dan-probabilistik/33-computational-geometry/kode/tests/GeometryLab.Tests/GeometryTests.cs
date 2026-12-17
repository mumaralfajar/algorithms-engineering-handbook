using GeometryLab;
using Xunit;

namespace GeometryLab.Tests;

public sealed class GeometryTests
{
    [Fact]
    public void SegmentsIntersect_CoversCrossingParallelAndCollinearCases()
    {
        Assert.True(GeometryAlgorithms.SegmentsIntersect(
            new(0, 0), new(4, 4), new(0, 4), new(4, 0)));
        Assert.False(GeometryAlgorithms.SegmentsIntersect(
            new(0, 0), new(4, 0), new(0, 2), new(4, 2)));
        Assert.True(GeometryAlgorithms.SegmentsIntersect(
            new(0, 0), new(5, 0), new(3, 0), new(8, 0)));
        Assert.False(GeometryAlgorithms.SegmentsIntersect(
            new(0, 0), new(2, 0), new(3, 0), new(5, 0)));
        // Overflow check pada koordinat besar
        Assert.Equal(1, GeometryAlgorithms.Orientation(
            new(0, 0), new(2_000_000_000L, 0), new(0, 2_000_000_000L)));
    }

    [Fact]
    public void ConvexHullAndrew_SatisfiesStrictCcwAndContainmentInvariant()
    {
        var rng = new Random(202633);
        var pts = new List<Point2D>();
        for (int i = 0; i < 60; i++)
        {
            pts.Add(new Point2D(rng.Next(-50, 51), rng.Next(-50, 51)));
        }

        var hull = GeometryAlgorithms.ConvexHullAndrew(pts);
        Assert.True(hull.Count >= 3);

        for (int i = 0; i < hull.Count; i++)
        {
            var a = hull[i];
            var b = hull[(i + 1) % hull.Count];
            var c = hull[(i + 2) % hull.Count];
            Assert.Equal(1, GeometryAlgorithms.Orientation(a, b, c));

            foreach (var p in pts)
            {
                Assert.True(GeometryAlgorithms.Orientation(a, b, p) >= 0);
            }
        }
    }

    [Fact]
    public void DifferentialOracle_ClosestPairMatchesBruteForce()
    {
        var rng = new Random(9933);
        for (int tc = 0; tc < 25; tc++)
        {
            int n = rng.Next(2, 80);
            var pts = new List<Point2D>(n);
            for (int i = 0; i < n; i++)
            {
                pts.Add(new Point2D(rng.Next(-200, 201), rng.Next(-200, 201)));
            }

            Int128 oracle = Int128.MaxValue;
            for (int i = 0; i < n; i++)
            {
                for (int j = i + 1; j < n; j++)
                {
                    Int128 d = GeometryAlgorithms.DistanceSquared(pts[i], pts[j]);
                    if (d < oracle) oracle = d;
                }
            }

            Assert.Equal(oracle, GeometryAlgorithms.ClosestPairDistanceSquared(pts));
        }
    }
}
