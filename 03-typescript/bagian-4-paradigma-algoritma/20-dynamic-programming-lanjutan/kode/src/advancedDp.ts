export interface MatrixChainResult {
  readonly minMultiplications: number;
  readonly parenthesization: string;
}

/**
 * Interval DP: Matrix Chain Multiplication dalam O(n^3).
 * dims memiliki panjang n + 1, di mana matriks A_i berukuran dims[i] x dims[i + 1].
 */
export function matrixChainOrder(dims: readonly number[]): MatrixChainResult {
  if (dims.length < 2) {
    throw new RangeError('dims minimal berisi 2 elemen untuk 1 matriks.');
  }
  const n = dims.length - 1;
  const dp = new Float64Array(n * n);
  const split = new Int32Array(n * n);

  for (let len = 2; len <= n; len++) {
    for (let i = 0; i <= n - len; i++) {
      const j = i + len - 1;
      let bestCost = Number.POSITIVE_INFINITY;
      let bestK = i;
      for (let k = i; k < j; k++) {
        const cost =
          dp[i * n + k]! +
          dp[(k + 1) * n + j]! +
          dims[i]! * dims[k + 1]! * dims[j + 1]!;
        if (cost < bestCost) {
          bestCost = cost;
          bestK = k;
        }
      }
      dp[i * n + j] = bestCost;
      split[i * n + j] = bestK;
    }
  }

  const formatParens = (i: number, j: number): string => {
    if (i === j) {
      return `A${i + 1}`;
    }
    const k = split[i * n + j]!;
    return `(${formatParens(i, k)} x ${formatParens(k + 1, j)})`;
  };

  return {
    minMultiplications: dp[n - 1]!,
    parenthesization: formatParens(0, n - 1),
  };
}

/**
 * Tree DP + Rerooting O(n): menghitung jumlah jarak dari setiap simpul u
 * ke seluruh simpul lain pada pohon berukuran n.
 */
export function sumOfDistancesInTree(
  n: number,
  edges: readonly [number, number][]
): number[] {
  if (!Number.isInteger(n) || n <= 0) {
    throw new RangeError(`n harus bilangan bulat positif: ${n}`);
  }
  if (edges.length !== n - 1) {
    throw new RangeError(`Pohon dengan ${n} simpul harus memiliki tepat ${n - 1} edge.`);
  }
  if (n === 1) {
    return [0];
  }

  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) {
    adj[u]!.push(v);
    adj[v]!.push(u);
  }

  const parent = new Int32Array(n).fill(-1);
  const order: number[] = [];
  const stack: number[] = [0];
  parent[0] = 0;

  while (stack.length > 0) {
    const u = stack.pop()!;
    order.push(u);
    for (const v of adj[u]!) {
      if (parent[v] === -1) {
        parent[v] = u;
        stack.push(v);
      }
    }
  }

  if (order.length !== n) {
    throw new RangeError('Graf masukan tidak terhubung sebagai pohon tunggal.');
  }

  const subtreeSize = new Int32Array(n).fill(1);
  const distSum = new Float64Array(n);

  // Fase 1: bottom-up postorder menghitung subtreeSize dan distSum[0]
  for (let idx = order.length - 1; idx >= 1; idx--) {
    const v = order[idx]!;
    const p = parent[v]!;
    subtreeSize[p] = subtreeSize[p]! + subtreeSize[v]!;
    distSum[p] = distSum[p]! + distSum[v]! + subtreeSize[v]!;
  }

  // Fase 2: top-down rerooting propagasi dari akar 0 ke semua anak
  for (let idx = 1; idx < order.length; idx++) {
    const v = order[idx]!;
    const p = parent[v]!;
    distSum[v] = distSum[p]! - subtreeSize[v]! + (n - subtreeSize[v]!);
  }

  return Array.from(distSum);
}

/**
 * Bitmask DP Held-Karp O(n^2 2^n): mencari biaya siklus Hamiltonian minimum
 * yang dimulai dan diakhiri di simpul 0.
 */
export function heldKarpTsp(cost: readonly (readonly number[])[]): number {
  const n = cost.length;
  if (n === 0) {
    return 0;
  }
  if (n === 1) {
    return 0;
  }
  if (n > 20) {
    throw new RangeError('heldKarpTsp dibatasi maksimal n <= 20 agar memori tetap terkendali.');
  }

  const numMasks = 1 << n;
  const dp = new Float64Array(numMasks * n);
  dp.fill(Number.POSITIVE_INFINITY);
  dp[1 * n + 0] = 0;

  for (let mask = 1; mask < numMasks; mask++) {
    if ((mask & 1) === 0) {
      continue;
    }
    for (let u = 0; u < n; u++) {
      if ((mask & (1 << u)) === 0) {
        continue;
      }
      const curCost = dp[mask * n + u]!;
      if (!Number.isFinite(curCost)) {
        continue;
      }
      const rowCost = cost[u]!;
      for (let v = 0; v < n; v++) {
        if ((mask & (1 << v)) !== 0) {
          continue;
        }
        const edgeCost = rowCost[v]!;
        if (!Number.isFinite(edgeCost)) {
          continue;
        }
        const nextMask = mask | (1 << v);
        const nextIdx = nextMask * n + v;
        const candidate = curCost + edgeCost;
        if (candidate < dp[nextIdx]!) {
          dp[nextIdx] = candidate;
        }
      }
    }
  }

  const fullMask = numMasks - 1;
  let best = Number.POSITIVE_INFINITY;
  for (let u = 1; u < n; u++) {
    const tourCost = dp[fullMask * n + u]! + cost[u]![0]!;
    if (tourCost < best) {
      best = tourCost;
    }
  }
  return best;
}

/**
 * Digit DP: menghitung banyaknya bilangan bulat x pada [0, limit]
 * yang memiliki jumlah digit tepat sama dengan targetSum.
 */
export function countNumbersWithDigitSum(limit: number, targetSum: number): number {
  if (!Number.isInteger(limit) || limit < 0) {
    throw new RangeError(`limit harus bilangan bulat non-negatif: ${limit}`);
  }
  if (!Number.isInteger(targetSum) || targetSum < 0) {
    return 0;
  }

  const digits = String(limit)
    .split('')
    .map((ch) => Number(ch));
  const len = digits.length;
  if (targetSum > 9 * len) {
    return 0;
  }

  const strideTight = targetSum + 1;
  const stridePos = 2 * strideTight;
  const memo = new Float64Array(len * stridePos).fill(-1);

  const dfs = (pos: number, tight: number, sum: number): number => {
    if (sum > targetSum) {
      return 0;
    }
    if (pos === len) {
      return sum === targetSum ? 1 : 0;
    }
    if (tight === 0) {
      const idx = pos * stridePos + sum;
      if (memo[idx] !== -1) {
        return memo[idx]!;
      }
    }

    const maxDigit = tight === 1 ? digits[pos]! : 9;
    let total = 0;
    for (let d = 0; d <= maxDigit; d++) {
      const nextTight = tight === 1 && d === maxDigit ? 1 : 0;
      total += dfs(pos + 1, nextTight, sum + d);
    }

    if (tight === 0) {
      memo[pos * stridePos + sum] = total;
    }
    return total;
  };

  return dfs(0, 1, 0);
}
