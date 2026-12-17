function swap(arr: number[], i: number, j: number): void {
  const tmp = arr[i]!;
  arr[i] = arr[j]!;
  arr[j] = tmp;
}

function partition3Way(arr: number[], lo: number, hi: number, pivotValue: number): [number, number] {
  let lt = lo;
  let i = lo;
  let gt = hi;
  while (i <= gt) {
    const v = arr[i]!;
    if (v < pivotValue) {
      swap(arr, lt, i);
      lt += 1;
      i += 1;
    } else if (v > pivotValue) {
      swap(arr, i, gt);
      gt -= 1;
    } else {
      i += 1;
    }
  }
  return [lt, gt];
}

function insertionSortRange(arr: number[], lo: number, hi: number): void {
  for (let i = lo + 1; i <= hi; i++) {
    const key = arr[i]!;
    let j = i - 1;
    while (j >= lo && arr[j]! > key) {
      arr[j + 1] = arr[j]!;
      j -= 1;
    }
    arr[j + 1] = key;
  }
}

/**
 * Quickselect dengan partisi 3-way dan PRNG deterministik opsional.
 * Ekspektasi waktu: Theta(n). Tidak memodifikasi array pemanggil.
 */
export function quickSelect(arr: readonly number[], k: number, seed = 0x1234_5678): number {
  if (!Number.isInteger(k) || k < 0 || k >= arr.length) {
    throw new RangeError(`k=${k} di luar batas [0, ${arr.length})`);
  }
  const work = [...arr];
  let rngState = seed >>> 0;
  let lo = 0;
  let hi = work.length - 1;

  while (lo <= hi) {
    rngState = (rngState + 0x6d2b79f5) >>> 0;
    const span = hi - lo + 1;
    const pivotIdx = lo + (rngState % span);
    const [lt, gt] = partition3Way(work, lo, hi, work[pivotIdx]!);
    if (k < lt) {
      hi = lt - 1;
    } else if (k > gt) {
      lo = gt + 1;
    } else {
      return work[k]!;
    }
  }
  return work[k]!;
}

/**
 * BFPRT (Median-of-Medians) deterministik dengan grup 5 dan partisi 3-way.
 * Kompleksitas terburuk dijamin O(n). Tidak memodifikasi array pemanggil.
 */
export function medianOfMediansSelect(arr: readonly number[], k: number): number {
  if (!Number.isInteger(k) || k < 0 || k >= arr.length) {
    throw new RangeError(`k=${k} di luar batas [0, ${arr.length})`);
  }
  const work = [...arr];
  return bfprt(work, 0, work.length - 1, k);
}

function bfprt(work: number[], lo: number, hi: number, k: number): number {
  while (true) {
    if (hi - lo + 1 <= 5) {
      insertionSortRange(work, lo, hi);
      return work[k]!;
    }

    let numMedians = 0;
    for (let g = lo; g <= hi; g += 5) {
      const gEnd = Math.min(g + 4, hi);
      insertionSortRange(work, g, gEnd);
      const medianIdx = g + ((gEnd - g) >>> 1);
      swap(work, lo + numMedians, medianIdx);
      numMedians += 1;
    }

    const pivot = bfprt(work, lo, lo + numMedians - 1, lo + (numMedians >>> 1));
    const [lt, gt] = partition3Way(work, lo, hi, pivot);
    if (k < lt) {
      hi = lt - 1;
    } else if (k > gt) {
      lo = gt + 1;
    } else {
      return work[k]!;
    }
  }
}

export function selectPercentile(arr: readonly number[], percentile: number): number {
  if (arr.length === 0) {
    throw new RangeError('Array kosong tidak memiliki persentil');
  }
  if (percentile < 0 || percentile > 100 || Number.isNaN(percentile)) {
    throw new RangeError('percentile harus berada di [0, 100]');
  }
  const k = Math.min(arr.length - 1, Math.floor((percentile / 100) * (arr.length - 1)));
  return medianOfMediansSelect(arr, k);
}
