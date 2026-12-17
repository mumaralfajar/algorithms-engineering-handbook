function enumerateSubsetSums(values: readonly number[], capacity: number): number[] {
  let sums = [0];
  for (let i = 0; i < values.length; i++) {
    const val = values[i]!;
    const next: number[] = [];
    for (let j = 0; j < sums.length; j++) {
      next.push(sums[j]!);
      const added = sums[j]! + val;
      if (added <= capacity) {
        next.push(added);
      }
    }
    sums = next;
  }
  return sums;
}

/**
 * Meet-in-the-Middle: mencari jumlah subset maksimum <= capacity pada array
 * non-negatif dalam O(n * 2^(n / 2)).
 */
export function meetInTheMiddleMaxSubsetSum(
  weights: readonly number[],
  capacity: number
): number {
  if (!Number.isFinite(capacity) || capacity < 0) {
    throw new RangeError(`capacity harus non-negatif: ${capacity}`);
  }
  for (let i = 0; i < weights.length; i++) {
    if (!Number.isFinite(weights[i]!) || weights[i]! < 0) {
      throw new RangeError(`weights[${i}] harus non-negatif.`);
    }
  }

  const mid = Math.floor(weights.length / 2);
  const leftSums = enumerateSubsetSums(weights.slice(0, mid), capacity);
  const rightSums = enumerateSubsetSums(weights.slice(mid), capacity);
  rightSums.sort((a, b) => a - b);

  let best = 0;
  for (let i = 0; i < leftSums.length; i++) {
    const l = leftSums[i]!;
    const remain = capacity - l;

    // Upper bound - 1 pada rightSums untuk mencari nilai terbesar <= remain
    let lo = 0;
    let hi = rightSums.length;
    while (lo < hi) {
      const m = lo + ((hi - lo) >>> 1);
      if (rightSums[m]! <= remain) {
        lo = m + 1;
      } else {
        hi = m;
      }
    }
    if (lo > 0) {
      const total = l + rightSums[lo - 1]!;
      if (total > best) {
        best = total;
      }
    }
  }

  return best;
}

export interface LinearLine {
  readonly m: bigint;
  readonly b: bigint;
}

/**
 * Monotonic Convex Hull Trick untuk minimum y = m*x + b.
 * Menuntut gradien m yang ditambahkan non-naik (m_new <= m_last).
 * Menggunakan BigInt agar determinan perkalian silang 100% eksak tanpa galat IEEE 754.
 */
export class MonotonicConvexHullTrick {
  private readonly hull: LinearLine[] = [];
  private head = 0;

  public get size(): number {
    return this.hull.length - this.head;
  }

  private static isBad(l1: LinearLine, l2: LinearLine, l3: LinearLine): boolean {
    // l1.m > l2.m > l3.m -> l2 tidak pernah optimal jika x(l1, l3) <= x(l1, l2)
    return (l3.b - l1.b) * (l1.m - l2.m) <= (l2.b - l1.b) * (l1.m - l3.m);
  }

  private static evalLine(line: LinearLine, x: bigint): bigint {
    return line.m * x + line.b;
  }

  public addLine(m: bigint, b: bigint): void {
    if (this.hull.length > this.head) {
      const last = this.hull[this.hull.length - 1]!;
      if (m > last.m) {
        throw new RangeError('Gradien m harus ditambahkan dalam urutan tidak menaik.');
      }
      if (m === last.m) {
        if (b >= last.b) {
          return;
        }
        this.hull.pop();
      }
    }

    const nextLine: LinearLine = { m, b };
    while (this.hull.length - this.head >= 2) {
      const l1 = this.hull[this.hull.length - 2]!;
      const l2 = this.hull[this.hull.length - 1]!;
      if (MonotonicConvexHullTrick.isBad(l1, l2, nextLine)) {
        this.hull.pop();
      } else {
        break;
      }
    }
    this.hull.push(nextLine);
  }

  /**
   * Query O(1) amortisasi saat nilai x monoton tidak menurun.
   */
  public queryMonotonic(x: bigint): bigint {
    if (this.hull.length <= this.head) {
      throw new Error('Convex Hull kosong.');
    }
    while (this.head + 1 < this.hull.length) {
      const curVal = MonotonicConvexHullTrick.evalLine(this.hull[this.head]!, x);
      const nextVal = MonotonicConvexHullTrick.evalLine(this.hull[this.head + 1]!, x);
      if (nextVal <= curVal) {
        this.head++;
      } else {
        break;
      }
    }
    return MonotonicConvexHullTrick.evalLine(this.hull[this.head]!, x);
  }

  /**
   * Query O(log n) untuk x sembarang (tidak harus monoton).
   */
  public queryArbitrary(x: bigint): bigint {
    if (this.hull.length <= this.head) {
      throw new Error('Convex Hull kosong.');
    }
    let lo = this.head;
    let hi = this.hull.length - 1;
    while (lo < hi) {
      const mid = lo + ((hi - lo) >>> 1);
      const v1 = MonotonicConvexHullTrick.evalLine(this.hull[mid]!, x);
      const v2 = MonotonicConvexHullTrick.evalLine(this.hull[mid + 1]!, x);
      if (v1 > v2) {
        lo = mid + 1;
      } else {
        hi = mid;
      }
    }
    return MonotonicConvexHullTrick.evalLine(this.hull[lo]!, x);
  }
}

/**
 * Divide-and-Conquer DP O(k n log n): mempartisi array non-negatif menjadi tepat k
 * subarray kontinu tidak kosong untuk meminimalkan jumlah kuadrat sum tiap subarray.
 */
export function partitionArrayMinSquaredSum(values: readonly number[], k: number): number {
  const n = values.length;
  if (!Number.isInteger(k) || k <= 0 || k > n) {
    throw new RangeError(`k harus di antara 1..${n}: ${k}`);
  }

  const prefix = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) {
    const val = values[i]!;
    if (!Number.isFinite(val) || val < 0) {
      throw new RangeError(`values[${i}] harus non-negatif: ${val}`);
    }
    prefix[i + 1] = prefix[i]! + val;
  }

  const cost = (l: number, r: number): number => {
    const s = prefix[r]! - prefix[l]!;
    return s * s;
  };

  let prev = new Float64Array(n + 1).fill(Number.POSITIVE_INFINITY);
  let curr = new Float64Array(n + 1).fill(Number.POSITIVE_INFINITY);
  prev[0] = 0;

  for (let part = 1; part <= k; part++) {
    curr.fill(Number.POSITIVE_INFINITY);

    const compute = (l: number, r: number, optL: number, optR: number): void => {
      if (l > r) {
        return;
      }
      const mid = (l + r) >>> 1;
      let bestCost = Number.POSITIVE_INFINITY;
      let bestSplit = optL;
      const limit = Math.min(mid - 1, optR);

      for (let s = optL; s <= limit; s++) {
        const candidate = prev[s]! + cost(s, mid);
        if (candidate < bestCost) {
          bestCost = candidate;
          bestSplit = s;
        }
      }

      curr[mid] = bestCost;
      compute(l, mid - 1, optL, bestSplit);
      compute(mid + 1, r, bestSplit, optR);
    };

    compute(part, n, part - 1, n - 1);
    const tmp = prev;
    prev = curr;
    curr = tmp;
  }

  return prev[n]!;
}
