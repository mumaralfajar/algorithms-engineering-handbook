/**
 * Sliding Window O(n): mencari panjang subarray kontinu terpanjang pada array
 * elemen non-negatif dengan jumlah <= maxSum.
 */
export function longestSubarraySumAtMost(values: readonly number[], maxSum: number): number {
  if (!Number.isFinite(maxSum) || maxSum < 0) {
    throw new RangeError(`maxSum harus non-negatif: ${maxSum}`);
  }

  let left = 0;
  let windowSum = 0;
  let bestLen = 0;

  for (let right = 0; right < values.length; right++) {
    const val = values[right]!;
    if (!Number.isFinite(val) || val < 0) {
      throw new RangeError(
        `values[${right}] bernilai negatif (${val}); sliding window menuntut nilai non-negatif.`
      );
    }
    windowSum += val;
    while (windowSum > maxSum && left <= right) {
      windowSum -= values[left]!;
      left++;
    }
    const len = right - left + 1;
    if (len > bestLen) {
      bestLen = len;
    }
  }

  return bestLen;
}

/**
 * Invariant interval setengah terbuka [lo, hi):
 * mengembalikan indeks terkecil i pada [0, sorted.length] sehingga sorted[i] >= target.
 */
export function lowerBound(sorted: readonly number[], target: number): number {
  let lo = 0;
  let hi = sorted.length;
  while (lo < hi) {
    const mid = lo + ((hi - lo) >>> 1);
    if (sorted[mid]! < target) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  return lo;
}

/**
 * Invariant interval setengah terbuka [lo, hi):
 * mengembalikan indeks terkecil i pada [0, sorted.length] sehingga sorted[i] > target.
 */
export function upperBound(sorted: readonly number[], target: number): number {
  let lo = 0;
  let hi = sorted.length;
  while (lo < hi) {
    const mid = lo + ((hi - lo) >>> 1);
    if (sorted[mid]! <= target) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  return lo;
}

function canShipWithinDays(
  weights: readonly number[],
  days: number,
  capacity: number
): boolean {
  let usedDays = 1;
  let currentLoad = 0;
  for (let i = 0; i < weights.length; i++) {
    const w = weights[i]!;
    if (w > capacity) {
      return false;
    }
    if (currentLoad + w > capacity) {
      usedDays++;
      currentLoad = w;
      if (usedDays > days) {
        return false;
      }
    } else {
      currentLoad += w;
    }
  }
  return true;
}

/**
 * Binary Search on Answer (Parametric Search) dalam O(n log(sum(weights))):
 * mencari kapasitas minimum kapal agar seluruh paket terkirim berurutan dalam <= days hari.
 */
export function minCapacityToShipWithinDays(
  weights: readonly number[],
  days: number
): number {
  if (!Number.isInteger(days) || days <= 0) {
    throw new RangeError(`days harus bilangan bulat positif: ${days}`);
  }
  if (weights.length === 0) {
    return 0;
  }

  let lo = 0;
  let hi = 0;
  for (let i = 0; i < weights.length; i++) {
    const w = weights[i]!;
    if (!Number.isFinite(w) || w < 0) {
      throw new RangeError(`weights[${i}] harus non-negatif: ${w}`);
    }
    if (w > lo) {
      lo = w;
    }
    hi += w;
  }

  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (canShipWithinDays(weights, days, mid)) {
      hi = mid;
    } else {
      lo = mid + 1;
    }
  }
  return lo;
}
