export interface LcsResult {
  readonly length: number;
  readonly subsequence: string;
}

export interface KnapsackResult {
  readonly maxValue: number;
  readonly selectedIndices: number[];
}

/**
 * Menghitung Longest Common Subsequence (LCS) dua string menggunakan tabel DP
 * datar Int32Array berukuran (m + 1) * (n + 1), lalu merekonstruksi subsekuens.
 */
export function lcsWithReconstruction(a: string, b: string): LcsResult {
  const m = a.length;
  const n = b.length;
  const cols = n + 1;
  const dp = new Int32Array((m + 1) * cols);

  for (let i = 1; i <= m; i++) {
    const chA = a.charCodeAt(i - 1);
    const rowOffset = i * cols;
    const prevRowOffset = (i - 1) * cols;
    for (let j = 1; j <= n; j++) {
      if (chA === b.charCodeAt(j - 1)) {
        dp[rowOffset + j] = dp[prevRowOffset + j - 1]! + 1;
      } else {
        const up = dp[prevRowOffset + j]!;
        const left = dp[rowOffset + j - 1]!;
        dp[rowOffset + j] = up >= left ? up : left;
      }
    }
  }

  const length = dp[m * cols + n]!;
  const chars: string[] = [];
  let i = m;
  let j = n;
  while (i > 0 && j > 0) {
    if (a.charCodeAt(i - 1) === b.charCodeAt(j - 1)) {
      chars.push(a[i - 1]!);
      i--;
      j--;
    } else if (dp[(i - 1) * cols + j]! >= dp[i * cols + (j - 1)]!) {
      i--;
    } else {
      j--;
    }
  }
  chars.reverse();

  return {
    length,
    subsequence: chars.join(''),
  };
}

function validateKnapsackInputs(
  weights: readonly number[],
  values: readonly number[],
  capacity: number
): void {
  if (weights.length !== values.length) {
    throw new RangeError('Panjang weights dan values harus sama.');
  }
  if (!Number.isInteger(capacity) || capacity < 0) {
    throw new RangeError(`capacity harus bilangan bulat non-negatif: ${capacity}`);
  }
  for (let i = 0; i < weights.length; i++) {
    const w = weights[i]!;
    const v = values[i]!;
    if (!Number.isInteger(w) || w < 0) {
      throw new RangeError(`weight[${i}] harus bilangan bulat non-negatif: ${w}`);
    }
    if (!Number.isFinite(v) || v < 0) {
      throw new RangeError(`value[${i}] harus bilangan non-negatif: ${v}`);
    }
  }
}

/**
 * Menyelesaikan 0/1 Knapsack bottom-up dengan tabel 2D datar Float64Array
 * dan merekonstruksi indeks item terpilih secara terurut menaik.
 */
export function knapsack01WithItems(
  weights: readonly number[],
  values: readonly number[],
  capacity: number
): KnapsackResult {
  validateKnapsackInputs(weights, values, capacity);

  const n = weights.length;
  const cols = capacity + 1;
  const dp = new Float64Array((n + 1) * cols);

  for (let i = 1; i <= n; i++) {
    const w = weights[i - 1]!;
    const v = values[i - 1]!;
    const rowOffset = i * cols;
    const prevRowOffset = (i - 1) * cols;

    for (let c = 0; c <= capacity; c++) {
      let best = dp[prevRowOffset + c]!;
      if (w <= c) {
        const take = dp[prevRowOffset + (c - w)]! + v;
        if (take > best) {
          best = take;
        }
      }
      dp[rowOffset + c] = best;
    }
  }

  const maxValue = dp[n * cols + capacity]!;
  const selectedIndices: number[] = [];
  let c = capacity;
  for (let i = n; i >= 1; i--) {
    const rowOffset = i * cols;
    const prevRowOffset = (i - 1) * cols;
    if (dp[rowOffset + c]! > dp[prevRowOffset + c]!) {
      selectedIndices.push(i - 1);
      c -= weights[i - 1]!;
    }
  }
  selectedIndices.reverse();

  return {
    maxValue,
    selectedIndices,
  };
}

/**
 * Menyelesaikan 0/1 Knapsack menggunakan top-down memoization dengan tabel
 * datar Float64Array bertanda sentinel -1.
 */
export function knapsack01Memoized(
  weights: readonly number[],
  values: readonly number[],
  capacity: number
): number {
  validateKnapsackInputs(weights, values, capacity);

  const n = weights.length;
  const cols = capacity + 1;
  const memo = new Float64Array((n + 1) * cols);
  memo.fill(-1);

  const solve = (i: number, cap: number): number => {
    if (i === 0) {
      return 0;
    }
    const idx = i * cols + cap;
    const cached = memo[idx]!;
    if (cached !== -1) {
      return cached;
    }

    let best = solve(i - 1, cap);
    const w = weights[i - 1]!;
    if (w <= cap) {
      const take = solve(i - 1, cap - w) + values[i - 1]!;
      if (take > best) {
        best = take;
      }
    }
    memo[idx] = best;
    return best;
  };

  return solve(n, capacity);
}

/**
 * Menghitung Levenshtein Edit Distance dengan space optimization O(min(m, n))
 * menggunakan dua baris Int32Array bergantian.
 */
export function editDistance(source: string, target: string): number {
  let a = source;
  let b = target;
  if (a.length < b.length) {
    a = target;
    b = source;
  }

  const m = a.length;
  const n = b.length;
  let prev = new Int32Array(n + 1);
  let curr = new Int32Array(n + 1);

  for (let j = 0; j <= n; j++) {
    prev[j] = j;
  }

  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    const chA = a.charCodeAt(i - 1);
    for (let j = 1; j <= n; j++) {
      if (chA === b.charCodeAt(j - 1)) {
        curr[j] = prev[j - 1]!;
      } else {
        const replaceCost = prev[j - 1]!;
        const deleteCost = prev[j]!;
        const insertCost = curr[j - 1]!;
        curr[j] = 1 + Math.min(replaceCost, deleteCost, insertCost);
      }
    }
    const tmp = prev;
    prev = curr;
    curr = tmp;
  }

  return prev[n]!;
}
