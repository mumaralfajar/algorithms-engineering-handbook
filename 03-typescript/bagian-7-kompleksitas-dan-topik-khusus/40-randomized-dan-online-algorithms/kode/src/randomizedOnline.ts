const DETERMINISTIC_BASES_64 = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n] as const;

function modPow(base: bigint, exp: bigint, mod: bigint): bigint {
  let result = 1n;
  let b = base % mod;
  let e = exp;
  while (e > 0n) {
    if ((e & 1n) === 1n) {
      result = (result * b) % mod;
    }
    b = (b * b) % mod;
    e >>= 1n;
  }
  return result;
}

/**
 * Miller-Rabin deterministik untuk seluruh bilangan < 2^64 menggunakan 12 basis prima pertama.
 */
export function isProbablePrimeMillerRabin(n: bigint): boolean {
  if (n < 2n) return false;
  for (const p of DETERMINISTIC_BASES_64) {
    if (n === p) return true;
    if (n % p === 0n) return false;
  }

  let d = n - 1n;
  let s = 0;
  while ((d & 1n) === 0n) {
    d >>= 1n;
    s++;
  }

  for (const base of DETERMINISTIC_BASES_64) {
    if (base >= n) break;
    let x = modPow(base, d, n);
    if (x === 1n || x === n - 1n) continue;
    let composite = true;
    for (let r = 1; r < s; r++) {
      x = (x * x) % n;
      if (x === n - 1n) {
        composite = false;
        break;
      }
    }
    if (composite) return false;
  }
  return true;
}

export function skiRentalOnlineCost(buyCost: number, actualSkiDays: number): number {
  if (buyCost <= 0 || actualSkiDays < 0) {
    throw new RangeError('buyCost harus > 0 dan actualSkiDays >= 0.');
  }
  if (actualSkiDays < buyCost) {
    return actualSkiDays;
  }
  return buyCost - 1 + buyCost;
}

export function skiRentalOptimalCost(buyCost: number, actualSkiDays: number): number {
  if (buyCost <= 0 || actualSkiDays < 0) {
    throw new RangeError('buyCost harus > 0 dan actualSkiDays >= 0.');
  }
  return Math.min(buyCost, actualSkiDays);
}

export function lruPagingMisses(cacheSize: number, requests: readonly number[]): number {
  if (cacheSize <= 0) {
    throw new RangeError('cacheSize harus > 0.');
  }
  const cache = new Map<number, true>();
  let misses = 0;
  for (const page of requests) {
    if (cache.has(page)) {
      cache.delete(page);
      cache.set(page, true);
    } else {
      misses++;
      if (cache.size === cacheSize) {
        const oldest = cache.keys().next().value;
        if (oldest !== undefined) {
          cache.delete(oldest);
        }
      }
      cache.set(page, true);
    }
  }
  return misses;
}

export function beladyOptimalMisses(cacheSize: number, requests: readonly number[]): number {
  if (cacheSize <= 0) {
    throw new RangeError('cacheSize harus > 0.');
  }
  const cache = new Set<number>();
  let misses = 0;
  for (let i = 0; i < requests.length; i++) {
    const page = requests[i]!;
    if (cache.has(page)) continue;
    misses++;
    if (cache.size === cacheSize) {
      let evictCandidate = -1;
      let farthest = -1;
      for (const cached of cache) {
        let nextUse = Infinity;
        for (let j = i + 1; j < requests.length; j++) {
          if (requests[j] === cached) {
            nextUse = j;
            break;
          }
        }
        if (nextUse > farthest) {
          farthest = nextUse;
          evictCandidate = cached;
        }
      }
      cache.delete(evictCandidate);
    }
    cache.add(page);
  }
  return misses;
}
