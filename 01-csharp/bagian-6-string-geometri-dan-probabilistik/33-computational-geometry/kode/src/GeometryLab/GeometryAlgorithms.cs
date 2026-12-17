namespace GeometryLab;

public readonly record struct Point2D(long X, long Y);

public static class GeometryAlgorithms
{
    /// <summary>
    /// Orientasi tiga titik menggunakan Int128 agar 100% bebas integer overflow:
    /// +1 = counter-clockwise (CCW), -1 = clockwise (CW), 0 = collinear.
    /// </summary>
    public static int Orientation(Point2D a, Point2D b, Point2D c)
    {
        Int128 cross = (Int128)(b.X - a.X) * (c.Y - a.Y)
                     - (Int128)(b.Y - a.Y) * (c.X - a.X);
        if (cross > 0) return 1;
        if (cross < 0) return -1;
        return 0;
    }

    private static bool OnSegment(Point2D p, Point2D q, Point2D r) =>
        q.X >= Math.Min(p.X, r.X) && q.X <= Math.Max(p.X, r.X) &&
        q.Y >= Math.Min(p.Y, r.Y) && q.Y <= Math.Max(p.Y, r.Y);

    public static bool SegmentsIntersect(Point2D p1, Point2D q1, Point2D p2, Point2D q2)
    {
        int o1 = Orientation(p1, q1, p2);
        int o2 = Orientation(p1, q1, q2);
        int o3 = Orientation(p2, q2, p1);
        int o4 = Orientation(p2, q2, q1);

        if (o1 != o2 && o3 != o4) return true;
        if (o1 == 0 && OnSegment(p1, p2, q1)) return true;
        if (o2 == 0 && OnSegment(p1, q2, q1)) return true;
        if (o3 == 0 && OnSegment(p2, p1, q2)) return true;
        if (o4 == 0 && OnSegment(p2, q1, q2)) return true;
        return false;
    }

    /// <summary>
    /// Andrew's Monotone Chain O(n log n): mengembalikan titik-titik Convex Hull dalam urutan CCW ketat.
    /// </summary>
    public static List<Point2D> ConvexHullAndrew(IReadOnlyList<Point2D> points)
    {
        if (points.Count == 0) return [];
        var sorted = points.Distinct().OrderBy(p => p.X).ThenBy(p => p.Y).ToArray();
        if (sorted.Length <= 2) return [.. sorted];

        var hull = new List<Point2D>(sorted.Length * 2);

        // Lower hull
        foreach (var p in sorted)
        {
            while (hull.Count >= 2 && Orientation(hull[^2], hull[^1], p) <= 0)
            {
                hull.RemoveAt(hull.Count - 1);
            }
            hull.Add(p);
        }

        // Upper hull
        int lowerCount = hull.Count;
        for (int i = sorted.Length - 2; i >= 0; i--)
        {
            var p = sorted[i];
            while (hull.Count > lowerCount && Orientation(hull[^2], hull[^1], p) <= 0)
            {
                hull.RemoveAt(hull.Count - 1);
            }
            hull.Add(p);
        }

        hull.RemoveAt(hull.Count - 1); // hapus duplikat titik awal
        return hull;
    }

    public static Int128 DistanceSquared(Point2D a, Point2D b)
    {
        Int128 dx = (Int128)a.X - b.X;
        Int128 dy = (Int128)a.Y - b.Y;
        return dx * dx + dy * dy;
    }

    /// <summary>
    /// Divide-and-Conquer Closest Pair of Points O(n log n).
    /// </summary>
    public static Int128 ClosestPairDistanceSquared(IReadOnlyList<Point2D> points)
    {
        if (points.Count < 2)
            throw new ArgumentException("Minimal 2 titik diperlukan.", nameof(points));

        var px = points.OrderBy(p => p.X).ThenBy(p => p.Y).ToArray();
        var py = points.OrderBy(p => p.Y).ThenBy(p => p.X).ToArray();

        static Int128 Solve(ReadOnlySpan<Point2D> ptsX, Point2D[] ptsY)
        {
            int n = ptsX.Length;
            if (n <= 3)
            {
                Int128 best = DistanceSquared(ptsX[0], ptsX[1]);
                for (int i = 0; i < n; i++)
                {
                    for (int j = i + 1; j < n; j++)
                    {
                        Int128 d = DistanceSquared(ptsX[i], ptsX[j]);
                        if (d < best) best = d;
                    }
                }
                return best;
            }

            int mid = n / 2;
            Point2D midPoint = ptsX[mid];

            var leftY = new List<Point2D>(mid);
            var rightY = new List<Point2D>(n - mid);
            foreach (var p in ptsY)
            {
                if (p.X < midPoint.X || (p.X == midPoint.X && p.Y < midPoint.Y))
                    leftY.Add(p);
                else
                    rightY.Add(p);
            }

            // Jika banyak titik berbagi (X, Y) tepat sama dengan midPoint, pisahkan aman secara seimbang
            if (leftY.Count == 0 || rightY.Count == 0)
            {
                Int128 bestFallback = Int128.MaxValue;
                for (int i = 0; i < n; i++)
                {
                    for (int j = i + 1; j < n; j++)
                    {
                        Int128 d = DistanceSquared(ptsX[i], ptsX[j]);
                        if (d < bestFallback) bestFallback = d;
                    }
                }
                return bestFallback;
            }

            Int128 dl = Solve(ptsX[..mid], [.. leftY]);
            Int128 dr = Solve(ptsX[mid..], [.. rightY]);
            Int128 deltaSq = dl < dr ? dl : dr;

            var strip = new List<Point2D>();
            foreach (var p in ptsY)
            {
                Int128 dx = (Int128)p.X - midPoint.X;
                if (dx * dx < deltaSq)
                    strip.Add(p);
            }

            for (int i = 0; i < strip.Count; i++)
            {
                for (int j = i + 1; j < strip.Count; j++)
                {
                    Int128 dy = (Int128)strip[j].Y - strip[i].Y;
                    if (dy * dy >= deltaSq) break;
                    Int128 d = DistanceSquared(strip[i], strip[j]);
                    if (d < deltaSq) deltaSq = d;
                }
            }

            return deltaSq;
        }

        return Solve(px, py);
    }
}
