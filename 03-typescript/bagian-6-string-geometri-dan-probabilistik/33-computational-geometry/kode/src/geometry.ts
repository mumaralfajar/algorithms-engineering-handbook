export interface Point2D {
  readonly x: bigint;
  readonly y: bigint;
}

/**
 * Mengembalikan orientasi tiga titik menggunakan BigInt eksak:
 * +1 = counter-clockwise (CCW), -1 = clockwise (CW), 0 = collinear.
 */
export function orientation(a: Point2D, b: Point2D, c: Point2D): -1 | 0 | 1 {
  const cross = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  if (cross > 0n) return 1;
  if (cross < 0n) return -1;
  return 0;
}

function onSegment(p: Point2D, q: Point2D, r: Point2D): boolean {
  const minX = p.x < r.x ? p.x : r.x;
  const maxX = p.x > r.x ? p.x : r.x;
  const minY = p.y < r.y ? p.y : r.y;
  const maxY = p.y > r.y ? p.y : r.y;
  return q.x >= minX && q.x <= maxX && q.y >= minY && q.y <= maxY;
}

export function segmentsIntersect(
  p1: Point2D,
  q1: Point2D,
  p2: Point2D,
  q2: Point2D
): boolean {
  const o1 = orientation(p1, q1, p2);
  const o2 = orientation(p1, q1, q2);
  const o3 = orientation(p2, q2, p1);
  const o4 = orientation(p2, q2, q1);

  if (o1 !== o2 && o3 !== o4) return true;
  if (o1 === 0 && onSegment(p1, p2, q1)) return true;
  if (o2 === 0 && onSegment(p1, q2, q1)) return true;
  if (o3 === 0 && onSegment(p2, p1, q2)) return true;
  if (o4 === 0 && onSegment(p2, q1, q2)) return true;
  return false;
}

export function convexHullAndrew(points: readonly Point2D[]): Point2D[] {
  if (points.length === 0) return [];

  const uniqueMap = new Map<string, Point2D>();
  for (const p of points) {
    uniqueMap.set(`${p.x},${p.y}`, p);
  }
  const sorted = Array.from(uniqueMap.values()).sort((a, b) => {
    if (a.x !== b.x) return a.x < b.x ? -1 : 1;
    if (a.y !== b.y) return a.y < b.y ? -1 : 1;
    return 0;
  });

  if (sorted.length <= 2) return sorted;

  const hull: Point2D[] = [];
  for (const p of sorted) {
    while (
      hull.length >= 2 &&
      orientation(hull[hull.length - 2]!, hull[hull.length - 1]!, p) <= 0
    ) {
      hull.pop();
    }
    hull.push(p);
  }

  const lowerCount = hull.length;
  for (let i = sorted.length - 2; i >= 0; i--) {
    const p = sorted[i]!;
    while (
      hull.length > lowerCount &&
      orientation(hull[hull.length - 2]!, hull[hull.length - 1]!, p) <= 0
    ) {
      hull.pop();
    }
    hull.push(p);
  }

  hull.pop();
  return hull;
}

export function distanceSquared(a: Point2D, b: Point2D): bigint {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return dx * dx + dy * dy;
}

export function closestPairDistanceSquared(points: readonly Point2D[]): bigint {
  if (points.length < 2) {
    throw new RangeError('Minimal 2 titik diperlukan.');
  }
  const px = [...points].sort((a, b) =>
    a.x !== b.x ? (a.x < b.x ? -1 : 1) : a.y < b.y ? -1 : a.y > b.y ? 1 : 0
  );
  const py = [...points].sort((a, b) =>
    a.y !== b.y ? (a.y < b.y ? -1 : 1) : a.x < b.x ? -1 : a.x > b.x ? 1 : 0
  );

  const solve = (ptsX: readonly Point2D[], ptsY: readonly Point2D[]): bigint => {
    const n = ptsX.length;
    if (n <= 3) {
      let best = distanceSquared(ptsX[0]!, ptsX[1]!);
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          const d = distanceSquared(ptsX[i]!, ptsX[j]!);
          if (d < best) best = d;
        }
      }
      return best;
    }

    const mid = Math.floor(n / 2);
    const midPoint = ptsX[mid]!;
    const leftY: Point2D[] = [];
    const rightY: Point2D[] = [];
    for (const p of ptsY) {
      if (p.x < midPoint.x || (p.x === midPoint.x && p.y < midPoint.y)) {
        leftY.push(p);
      } else {
        rightY.push(p);
      }
    }

    if (leftY.length === 0 || rightY.length === 0) {
      let best = distanceSquared(ptsX[0]!, ptsX[1]!);
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          const d = distanceSquared(ptsX[i]!, ptsX[j]!);
          if (d < best) best = d;
        }
      }
      return best;
    }

    const dl = solve(ptsX.slice(0, mid), leftY);
    const dr = solve(ptsX.slice(mid), rightY);
    let deltaSq = dl < dr ? dl : dr;

    const strip: Point2D[] = [];
    for (const p of ptsY) {
      const dx = p.x - midPoint.x;
      if (dx * dx < deltaSq) {
        strip.push(p);
      }
    }

    for (let i = 0; i < strip.length; i++) {
      for (let j = i + 1; j < strip.length; j++) {
        const dy = strip[j]!.y - strip[i]!.y;
        if (dy * dy >= deltaSq) break;
        const d = distanceSquared(strip[i]!, strip[j]!);
        if (d < deltaSq) deltaSq = d;
      }
    }
    return deltaSq;
  };

  return solve(px, py);
}
