export interface Point2D {
  readonly x: number;
  readonly y: number;
}

/**
 * Selalu menginisialisasi properti dalam urutan identik agar V8 Hidden Class (Map)
 * tetap monomorphic pada hot path.
 */
export function createMonomorphicPoint(x: number, y: number): Point2D {
  return { x, y };
}

export function sumSquaredDistancesAoO(
  points: readonly Point2D[],
  ox: number,
  oy: number
): number {
  let sum = 0;
  for (let i = 0; i < points.length; i++) {
    const p = points[i]!;
    const dx = p.x - ox;
    const dy = p.y - oy;
    sum += dx * dx + dy * dy;
  }
  return sum;
}

/**
 * Kernel numerik Structure-of-Arrays (SoA) di atas Float64Array kontigu:
 * bebas pointer chasing dan bebas transisi Hidden Class di V8 TurboFan.
 */
export function sumSquaredDistancesSoA(
  xs: Float64Array,
  ys: Float64Array,
  ox: number,
  oy: number
): number {
  if (xs.length !== ys.length) {
    throw new RangeError('xs dan ys harus memiliki panjang yang sama.');
  }
  let sum = 0;
  for (let i = 0; i < xs.length; i++) {
    const dx = xs[i]! - ox;
    const dy = ys[i]! - oy;
    sum += dx * dx + dy * dy;
  }
  return sum;
}

/**
 * Menjumlahkan bilangan bulat CSV langsung melalui charCodeAt tanpa alokasi csv.split(',').
 */
export function parseAndSumCsvZeroAlloc(csv: string): number {
  const n = csv.length;
  let total = 0;
  let i = 0;

  while (i < n) {
    while (i < n && (csv.charCodeAt(i) === 32 || csv.charCodeAt(i) === 44)) {
      i++;
    }
    if (i >= n) break;

    let negative = false;
    const first = csv.charCodeAt(i);
    if (first === 45) {
      negative = true;
      i++;
    } else if (first === 43) {
      i++;
    }

    let val = 0;
    let hasDigit = false;
    while (i < n) {
      const code = csv.charCodeAt(i);
      if (code >= 48 && code <= 57) {
        val = val * 10 + (code - 48);
        hasDigit = true;
        i++;
      } else if (code === 44 || code === 32) {
        break;
      } else {
        throw new Error(`Karakter CSV tidak valid pada indeks ${i}`);
      }
    }
    if (!hasDigit) {
      throw new Error(`Token angka tidak valid pada indeks ${i}`);
    }
    total += negative ? -val : val;
  }
  return total;
}
