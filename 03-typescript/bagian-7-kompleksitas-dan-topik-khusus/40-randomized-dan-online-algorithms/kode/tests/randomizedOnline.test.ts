import { describe, expect, it } from 'vitest';
import {
  beladyOptimalMisses,
  isProbablePrimeMillerRabin,
  lruPagingMisses,
  skiRentalOnlineCost,
  skiRentalOptimalCost,
} from '../src/randomizedOnline.js';

function isPrimeTrial(n: bigint): boolean {
  if (n < 2n) return false;
  for (let d = 2n; d * d <= n; d++) {
    if (n % d === 0n) return false;
  }
  return true;
}

describe('RandomizedOnline', () => {
  it('Miller-Rabin cocok dengan trial division dan menolak bilangan Carmichael', () => {
    for (let n = 0n; n <= 2000n; n++) {
      expect(isProbablePrimeMillerRabin(n)).toBe(isPrimeTrial(n));
    }
    for (const c of [561n, 1105n, 1729n, 2465n, 2821n, 6601n, 8911n]) {
      expect(isProbablePrimeMillerRabin(c)).toBe(false);
    }
    expect(isProbablePrimeMillerRabin(1_000_000_007n)).toBe(true);
    expect(isProbablePrimeMillerRabin(2_305_843_009_213_693_951n)).toBe(true);
  });

  it('Ski Rental menjaga batas 2-competitive', () => {
    const buyCost = 10;
    for (let days = 1; days <= 30; days++) {
      expect(skiRentalOnlineCost(buyCost, days)).toBeLessThanOrEqual(
        2 * skiRentalOptimalCost(buyCost, days)
      );
    }
  });

  it('LRU Paging memenuhi batas k-competitive terhadap Belady Optimal', () => {
    const cacheSize = 3;
    const requests = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5, 1, 3, 2, 4];
    const lru = lruPagingMisses(cacheSize, requests);
    const opt = beladyOptimalMisses(cacheSize, requests);
    expect(lru).toBeGreaterThanOrEqual(opt);
    expect(lru).toBeLessThanOrEqual(cacheSize * opt);
  });
});
