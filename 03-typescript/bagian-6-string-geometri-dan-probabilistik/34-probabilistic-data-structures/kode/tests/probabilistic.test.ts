import { describe, expect, it } from 'vitest';
import {
  BloomFilter,
  CountMinSketch,
  HyperLogLog,
} from '../src/probabilistic.js';

describe('M34 Probabilistic Data Structures', () => {
  it('BloomFilter memiliki 0 false negative dan FPR empiris terkendali', () => {
    const n = 2000;
    const targetFpr = 0.01;
    const bf = new BloomFilter(n, targetFpr);
    for (let i = 0; i < n; i++) bf.add(`inserted-${i}`);
    for (let i = 0; i < n; i++) expect(bf.mightContain(`inserted-${i}`)).toBe(true);

    let fp = 0;
    const probes = 5000;
    for (let i = 0; i < probes; i++) {
      if (bf.mightContain(`absent-${i}`)) fp++;
    }
    expect(fp / probes).toBeLessThanOrEqual(targetFpr * 2.5);
  });

  it('CountMinSketch tidak pernah underestimate frekuensi eksak', () => {
    const cms = new CountMinSketch(0.002, 0.001);
    const exact = new Map<string, number>();
    for (let i = 0; i < 1000; i++) {
      const key = `item-${i % 120}`;
      const w = i % 15 === 0 ? 25 : 1;
      cms.add(key, w);
      exact.set(key, (exact.get(key) ?? 0) + w);
    }
    for (const [k, count] of exact) {
      expect(cms.estimate(k)).toBeGreaterThanOrEqual(count);
    }
  });

  it('HyperLogLog mengestimasi kardinalitas dalam galat < 5% dan idempoten', () => {
    const hll = new HyperLogLog(12);
    const unique = 20_000;
    for (let r = 0; r < 2; r++) {
      for (let i = 0; i < unique; i++) {
        hll.add(`user-${i}`);
      }
    }
    const est = hll.estimateCardinality();
    const relError = Math.abs(est - unique) / unique;
    expect(relError).toBeLessThan(0.05);
  });
});
