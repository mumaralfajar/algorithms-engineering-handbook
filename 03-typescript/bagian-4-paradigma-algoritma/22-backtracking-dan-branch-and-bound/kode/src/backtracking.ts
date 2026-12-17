/**
 * Menghitung jumlah solusi N-Queens dengan bitmask 32-bit untuk pelacakan
 * kolom, diagonal kiri, dan diagonal kanan dalam O(1) per langkah.
 */
export function countNQueens(n: number): number {
  if (!Number.isInteger(n) || n < 1 || n > 15) {
    throw new RangeError(`n harus di antara 1..15: ${n}`);
  }
  const allMask = (1 << n) - 1;
  let count = 0;

  const backtrack = (cols: number, diag1: number, diag2: number): void => {
    if (cols === allMask) {
      count++;
      return;
    }
    let avail = allMask & ~(cols | diag1 | diag2);
    while (avail !== 0) {
      const bit = avail & -avail;
      avail ^= bit;
      backtrack(cols | bit, (diag1 | bit) << 1, (diag2 | bit) >>> 1);
    }
  };

  backtrack(0, 0, 0);
  return count;
}

function popCount9(mask: number): number {
  let x = mask;
  let c = 0;
  while (x !== 0) {
    x &= x - 1;
    c++;
  }
  return c;
}

/**
 * Menyelesaikan papan Sudoku 9x9 menggunakan bitmask baris/kolom/blok 3x3
 * serta heuristik MRV (Minimum Remaining Values).
 * Mengembalikan salinan papan terpecahkan atau null jika tidak memiliki solusi.
 */
export function solveSudoku(board: readonly (readonly number[])[]): number[][] | null {
  if (board.length !== 9) {
    throw new RangeError('Papan Sudoku harus berukuran 9x9.');
  }
  const grid: number[][] = board.map((row) => {
    if (row.length !== 9) {
      throw new RangeError('Setiap baris Sudoku harus berisi 9 kolom.');
    }
    return [...row];
  });

  const rows = new Int32Array(9);
  const cols = new Int32Array(9);
  const boxes = new Int32Array(9);
  const empties: [number, number][] = [];

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const val = grid[r]![c]!;
      if (val === 0) {
        empties.push([r, c]);
      } else if (val >= 1 && val <= 9) {
        const bit = 1 << (val - 1);
        const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
        if ((rows[r]! & bit) !== 0 || (cols[c]! & bit) !== 0 || (boxes[b]! & bit) !== 0) {
          return null;
        }
        rows[r] = rows[r]! | bit;
        cols[c] = cols[c]! | bit;
        boxes[b] = boxes[b]! | bit;
      } else {
        throw new RangeError(`Nilai sel tidak valid pada (${r}, ${c}): ${val}`);
      }
    }
  }

  const allDigitsMask = (1 << 9) - 1;

  const dfs = (pos: number): boolean => {
    if (pos === empties.length) {
      return true;
    }

    // MRV: pilih sel kosong dengan kandidat valid paling sedikit
    let bestIdx = pos;
    let bestCandidates = 0;
    let minOptions = 10;

    for (let i = pos; i < empties.length; i++) {
      const [r, c] = empties[i]!;
      const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
      const candidates = allDigitsMask & ~(rows[r]! | cols[c]! | boxes[b]!);
      if (candidates === 0) {
        return false;
      }
      const count = popCount9(candidates);
      if (count < minOptions) {
        minOptions = count;
        bestIdx = i;
        bestCandidates = candidates;
        if (minOptions === 1) {
          break;
        }
      }
    }

    [empties[pos], empties[bestIdx]] = [empties[bestIdx]!, empties[pos]!];
    const [r, c] = empties[pos]!;
    const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);

    let avail = bestCandidates;
    while (avail !== 0) {
      const bit = avail & -avail;
      avail ^= bit;
      const digit = Math.clz32(bit) ^ 31; // 0..8
      grid[r]![c] = digit + 1;
      rows[r] = rows[r]! | bit;
      cols[c] = cols[c]! | bit;
      boxes[b] = boxes[b]! | bit;

      if (dfs(pos + 1)) {
        return true;
      }

      grid[r]![c] = 0;
      rows[r] = rows[r]! ^ bit;
      cols[c] = cols[c]! ^ bit;
      boxes[b] = boxes[b]! ^ bit;
    }

    [empties[pos], empties[bestIdx]] = [empties[bestIdx]!, empties[pos]!];
    return false;
  };

  return dfs(0) ? grid : null;
}

export interface BranchAndBoundResult {
  readonly maxValue: number;
  readonly exploredNodes: number;
}

/**
 * 0/1 Knapsack menggunakan Branch-and-Bound dengan upper bound relaksasi fraksional.
 */
export function branchAndBoundKnapsack(
  weights: readonly number[],
  values: readonly number[],
  capacity: number
): BranchAndBoundResult {
  if (weights.length !== values.length) {
    throw new RangeError('Panjang weights dan values harus sama.');
  }
  if (!Number.isFinite(capacity) || capacity < 0) {
    throw new RangeError(`capacity harus non-negatif: ${capacity}`);
  }

  const items = weights
    .map((w, idx) => ({ w, v: values[idx]! }))
    .filter((item) => item.w <= capacity && item.v > 0)
    .sort((a, b) => {
      const ratioA = a.w === 0 ? Number.POSITIVE_INFINITY : a.v / a.w;
      const ratioB = b.w === 0 ? Number.POSITIVE_INFINITY : b.v / b.w;
      return ratioB - ratioA;
    });

  const n = items.length;
  let bestValue = 0;
  let exploredNodes = 0;

  const upperBound = (idx: number, currentWeight: number, currentValue: number): number => {
    let bound = currentValue;
    let totalW = currentWeight;
    for (let i = idx; i < n; i++) {
      const item = items[i]!;
      if (totalW + item.w <= capacity) {
        totalW += item.w;
        bound += item.v;
      } else {
        const remain = capacity - totalW;
        bound += remain * (item.v / item.w);
        break;
      }
    }
    return bound;
  };

  const dfs = (idx: number, currentWeight: number, currentValue: number): void => {
    exploredNodes++;
    if (currentValue > bestValue) {
      bestValue = currentValue;
    }
    if (idx === n) {
      return;
    }
    if (upperBound(idx, currentWeight, currentValue) <= bestValue + 1e-9) {
      return;
    }

    const item = items[idx]!;
    if (currentWeight + item.w <= capacity) {
      dfs(idx + 1, currentWeight + item.w, currentValue + item.v);
    }
    if (upperBound(idx + 1, currentWeight, currentValue) > bestValue + 1e-9) {
      dfs(idx + 1, currentWeight, currentValue);
    }
  };

  dfs(0, 0, 0);
  return { maxValue: bestValue, exploredNodes };
}
