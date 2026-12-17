export type Comparator<T> = (a: T, b: T) => number;

/**
 * Insertion Sort in-place dan stabil pada rentang [lo, hi).
 * Loop invariant: sub-array [lo, i) selalu terurut menaik.
 */
export function insertionSort<T>(
  arr: T[],
  compare: Comparator<T>,
  lo = 0,
  hi = arr.length
): void {
  for (let i = lo + 1; i < hi; i++) {
    const key = arr[i]!;
    let j = i - 1;
    while (j >= lo && compare(arr[j]!, key) > 0) {
      arr[j + 1] = arr[j]!;
      j -= 1;
    }
    arr[j + 1] = key;
  }
}

/**
 * Merge Sort stabil dengan satu scratch buffer yang dipakai ulang
 * untuk menekan alokasi heap di seluruh rekursi.
 */
export function mergeSort<T>(arr: T[], compare: Comparator<T>): void {
  if (arr.length <= 1) {
    return;
  }
  const scratch = new Array<T>(arr.length);
  mergeSortRange(arr, scratch, 0, arr.length, compare);
}

function mergeSortRange<T>(
  arr: T[],
  scratch: T[],
  lo: number,
  hi: number,
  compare: Comparator<T>
): void {
  if (hi - lo <= 16) {
    insertionSort(arr, compare, lo, hi);
    return;
  }
  const mid = lo + ((hi - lo) >>> 1);
  mergeSortRange(arr, scratch, lo, mid, compare);
  mergeSortRange(arr, scratch, mid, hi, compare);
  if (compare(arr[mid - 1]!, arr[mid]!) <= 0) {
    return;
  }
  mergeRanges(arr, scratch, lo, mid, hi, compare);
}

function mergeRanges<T>(
  arr: T[],
  scratch: T[],
  lo: number,
  mid: number,
  hi: number,
  compare: Comparator<T>
): void {
  for (let k = lo; k < hi; k++) {
    scratch[k] = arr[k]!;
  }
  let i = lo;
  let j = mid;
  let out = lo;
  while (i < mid && j < hi) {
    if (compare(scratch[i]!, scratch[j]!) <= 0) {
      arr[out++] = scratch[i++]!;
    } else {
      arr[out++] = scratch[j++]!;
    }
  }
  while (i < mid) {
    arr[out++] = scratch[i++]!;
  }
}

function computeMinRun(n: number): number {
  let r = 0;
  while (n >= 32) {
    r |= n & 1;
    n >>>= 1;
  }
  return n + r;
}

function reverseRange<T>(arr: T[], lo: number, hi: number): void {
  let left = lo;
  let right = hi - 1;
  while (left < right) {
    const tmp = arr[left]!;
    arr[left] = arr[right]!;
    arr[right] = tmp;
    left += 1;
    right -= 1;
  }
}

/**
 * TimSort ringkas: mendeteksi natural run (termasuk strictly decreasing lalu dibalik),
 * memperpanjang run pendek hingga minRun dengan insertion sort, lalu menggabungkan run secara stabil.
 */
export function timSortLite<T>(arr: T[], compare: Comparator<T>): void {
  const n = arr.length;
  if (n <= 1) {
    return;
  }
  const minRun = computeMinRun(n);
  const runs: Array<{ start: number; len: number }> = [];
  const scratch = new Array<T>(n);

  let idx = 0;
  while (idx < n) {
    let runEnd = idx + 1;
    if (runEnd < n) {
      if (compare(arr[runEnd]!, arr[idx]!) < 0) {
        while (runEnd < n && compare(arr[runEnd]!, arr[runEnd - 1]!) < 0) {
          runEnd += 1;
        }
        reverseRange(arr, idx, runEnd);
      } else {
        while (runEnd < n && compare(arr[runEnd]!, arr[runEnd - 1]!) >= 0) {
          runEnd += 1;
        }
      }
    }
    const targetEnd = Math.min(n, Math.max(runEnd, idx + minRun));
    if (targetEnd > runEnd) {
      insertionSort(arr, compare, idx, targetEnd);
      runEnd = targetEnd;
    }
    runs.push({ start: idx, len: runEnd - idx });
    idx = runEnd;

    while (runs.length >= 2) {
      const len = runs.length;
      const top = runs[len - 1]!;
      const prev = runs[len - 2]!;
      if (len >= 3 && runs[len - 3]!.len <= prev.len + top.len) {
        const third = runs[len - 3]!;
        if (third.len < top.len) {
          mergeRanges(arr, scratch, third.start, prev.start, prev.start + prev.len, compare);
          runs[len - 3] = { start: third.start, len: third.len + prev.len };
          runs[len - 2] = top;
          runs.pop();
        } else {
          mergeRanges(arr, scratch, prev.start, top.start, top.start + top.len, compare);
          runs[len - 2] = { start: prev.start, len: prev.len + top.len };
          runs.pop();
        }
      } else if (prev.len <= top.len) {
        mergeRanges(arr, scratch, prev.start, top.start, top.start + top.len, compare);
        runs[len - 2] = { start: prev.start, len: prev.len + top.len };
        runs.pop();
      } else {
        break;
      }
    }
  }

  while (runs.length > 1) {
    const top = runs.pop()!;
    const prev = runs[runs.length - 1]!;
    mergeRanges(arr, scratch, prev.start, top.start, top.start + top.len, compare);
    runs[runs.length - 1] = { start: prev.start, len: prev.len + top.len };
  }
}
