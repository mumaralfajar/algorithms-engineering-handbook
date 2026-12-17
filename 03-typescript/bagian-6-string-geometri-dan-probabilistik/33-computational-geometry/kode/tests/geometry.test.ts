import { describe, expect, it } from 'vitest';
import {
  closestPairDistanceSquared,
  convexHullAndrew,
  distanceSquared,
  orientation,
  segmentsIntersect,
  type Point2D,
} from '../src/geometry.js';

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x1_0000_0000;
  };
}

describe('M33 Computational Geometry', () => {
  it('segmentsIntersect & orientation eksak dengan BigInt', () => {
    expect(
      segmentsIntersect(
        { x: 0n, y: 0n },
        { x: 4n, y: 4n },
        { x: 0n, y: 4n },
        { x: 4n, y: 0n }
      )
    ).toBe(true);
    expect(
      segmentsIntersect(
        { x: 0n, y: 0n },
        { x: 4n, y: 0n },
        { x: 0n, y: 2n },
        { x: 4n, y: 2n }
      )
    ).toBe(false);
    expect(
      segmentsIntersect(
        { x: 0n, y: 0n },
        { x: 5n, y: 0n },
        { x: 3n, y: 0n },
        { x: 8n, y: 0n }
      )
    ).toBe(true);
    expect(
      orientation(
        { x: 0n, y: 0n },
        { x: 2_000_000_000n, y: 0n },
        { x: 0n, y: 2_000_000_000n }
      )
    ).toBe(1);
  });

  it('convexHullAndrew memenuhi invariant CCW ketat dan containment', () => {
    const rng = createRng(202633);
    const pts: Point2D[] = [];
    for (let i = 0; i < 60; i++) {
      pts.push({
        x: BigInt(Math.floor(rng() * 101) - 50),
        y: BigInt(Math.floor(rng() * 101) - 50),
      });
    }

    const hull = convexHullAndrew(pts);
    expect(hull.length).toBeGreaterThanOrEqual(3);

    for (let i = 0; i < hull.length; i++) {
      const a = hull[i]!;
      const b = hull[(i + 1) % hull.length]!;
      const c = hull[(i + 2) % hull.length]!;
      expect(orientation(a, b, c)).toBe(1);
      for (const p of pts) {
        expect(orientation(a, b, p)).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it('differential oracle: Closest Pair O(n log n) cocok dengan brute-force O(n^2)', () => {
    const rng = createRng(9933);
    for (let tc = 0; tc < 25; tc++) {
      const n = 2 + Math.floor(rng() * 78);
      const pts: Point2D[] = [];
      for (let i = 0; i < n; i++) {
        pts.push({
          x: BigInt(Math.floor(rng() * 401) - 200),
          y: BigInt(Math.floor(rng() * 401) - 200),
        });
      }

      let oracle = distanceSquared(pts[0]!, pts[1]!);
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          const d = distanceSquared(pts[i]!, pts[j]!);
          if (d < oracle) oracle = d;
        }
      }
      expect(closestPairDistanceSquared(pts)).toBe(oracle);
    }
  });
});
