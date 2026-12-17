import { describe, expect, it } from 'vitest';
import {
  createMonomorphicPoint,
  parseAndSumCsvZeroAlloc,
  sumSquaredDistancesAoO,
  sumSquaredDistancesSoA,
} from '../src/v8PerfKernels.js';

describe('V8PerfKernels', () => {
  it('Float64Array SoA menghasilkan nilai identik dengan AoO monomorphic', () => {
    const n = 1_000;
    const aoo = [];
    const xs = new Float64Array(n);
    const ys = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      xs[i] = i * 0.25;
      ys[i] = (n - i) * 0.5;
      aoo.push(createMonomorphicPoint(xs[i]!, ys[i]!));
    }
    expect(sumSquaredDistancesSoA(xs, ys, 10, -5)).toBeCloseTo(
      sumSquaredDistancesAoO(aoo, 10, -5),
      9
    );
  });

  it('parseAndSumCsvZeroAlloc cocok dengan oracle split', () => {
    const csv = ' 12, -5, 0, 1004, -99, 42 ';
    const expected = csv
      .trim()
      .split(',')
      .reduce((acc, s) => acc + Number(s.trim()), 0);
    expect(parseAndSumCsvZeroAlloc(csv)).toBe(expected);
    expect(parseAndSumCsvZeroAlloc('')).toBe(0);
  });
});
