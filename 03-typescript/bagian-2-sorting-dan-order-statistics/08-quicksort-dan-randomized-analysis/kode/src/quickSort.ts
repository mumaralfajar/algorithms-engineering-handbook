function swap(arr: number[], i: number, j: number): void {
  const tmp = arr[i]!;
  arr[i] = arr[j]!;
  arr[j] = tmp;
}

export function quickSortLomuto(arr: number[], lo = 0, hi = arr.length - 1): void {
  while (lo < hi) {
    const p = partitionLomuto(arr, lo, hi);
    if (p - lo < hi - p) {
      quickSortLomuto(arr, lo, p - 1);
      lo = p + 1;
    } else {
      quickSortLomuto(arr, p + 1, hi);
      hi = p - 1;
    }
  }
}

function partitionLomuto(arr: number[], lo: number, hi: number): number {
  const pivot = arr[hi]!;
  let i = lo;
  for (let j = lo; j < hi; j++) {
    if (arr[j]! <= pivot) {
      swap(arr, i, j);
      i += 1;
    }
  }
  swap(arr, i, hi);
  return i;
}

export function quickSortHoare(arr: number[], lo = 0, hi = arr.length - 1): void {
  while (lo < hi) {
    const p = partitionHoare(arr, lo, hi);
    if (p - lo < hi - p) {
      quickSortHoare(arr, lo, p);
      lo = p + 1;
    } else {
      quickSortHoare(arr, p + 1, hi);
      hi = p;
    }
  }
}

function partitionHoare(arr: number[], lo: number, hi: number): number {
  const pivot = arr[lo + ((hi - lo) >>> 1)]!;
  let i = lo - 1;
  let j = hi + 1;
  while (true) {
    do {
      i += 1;
    } while (arr[i]! < pivot);
    do {
      j -= 1;
    } while (arr[j]! > pivot);
    if (i >= j) {
      return j;
    }
    swap(arr, i, j);
  }
}

/**
 * Dutch National Flag 3-way Quicksort: sangat efisien untuk banyak kunci duplikat.
 */
export function quickSort3Way(arr: number[], lo = 0, hi = arr.length - 1): void {
  while (lo < hi) {
    const mid = lo + ((hi - lo) >>> 1);
    swap(arr, lo, mid);
    const pivot = arr[lo]!;
    let lt = lo;
    let i = lo + 1;
    let gt = hi;

    while (i <= gt) {
      const v = arr[i]!;
      if (v < pivot) {
        swap(arr, lt, i);
        lt += 1;
        i += 1;
      } else if (v > pivot) {
        swap(arr, i, gt);
        gt -= 1;
      } else {
        i += 1;
      }
    }

    if (lt - lo < hi - gt) {
      quickSort3Way(arr, lo, lt - 1);
      lo = gt + 1;
    } else {
      quickSort3Way(arr, gt + 1, hi);
      hi = lt - 1;
    }
  }
}

function insertionRange(arr: number[], lo: number, hi: number): void {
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

function heapSortRange(arr: number[], lo: number, hi: number): void {
  const n = hi - lo + 1;
  const siftDown = (root: number, end: number): void => {
    let idx = root;
    while (idx * 2 + 1 < end) {
      let child = idx * 2 + 1;
      if (child + 1 < end && arr[lo + child + 1]! > arr[lo + child]!) {
        child += 1;
      }
      if (arr[lo + idx]! >= arr[lo + child]!) {
        break;
      }
      swap(arr, lo + idx, lo + child);
      idx = child;
    }
  };
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    siftDown(i, n);
  }
  for (let end = n - 1; end > 0; end--) {
    swap(arr, lo, lo + end);
    siftDown(0, end);
  }
}

/**
 * IntroSort: median-of-three + batasan kedalaman 2*floor(log2(n)) fallback Heapsort + Insertion cutoff.
 */
export function introSort(arr: number[]): void {
  if (arr.length <= 1) {
    return;
  }
  const maxDepth = 2 * Math.floor(Math.log2(arr.length));
  introSortLoop(arr, 0, arr.length - 1, maxDepth);
}

function introSortLoop(arr: number[], lo: number, hi: number, depthLimit: number): void {
  while (hi - lo > 16) {
    if (depthLimit === 0) {
      heapSortRange(arr, lo, hi);
      return;
    }
    depthLimit -= 1;
    const mid = lo + ((hi - lo) >>> 1);
    if (arr[mid]! < arr[lo]!) swap(arr, lo, mid);
    if (arr[hi]! < arr[lo]!) swap(arr, lo, hi);
    if (arr[hi]! < arr[mid]!) swap(arr, mid, hi);
    swap(arr, mid, hi);

    const p = partitionLomuto(arr, lo, hi);
    if (p - lo < hi - p) {
      introSortLoop(arr, lo, p - 1, depthLimit);
      lo = p + 1;
    } else {
      introSortLoop(arr, p + 1, hi, depthLimit);
      hi = p - 1;
    }
  }
  insertionRange(arr, lo, hi);
}
