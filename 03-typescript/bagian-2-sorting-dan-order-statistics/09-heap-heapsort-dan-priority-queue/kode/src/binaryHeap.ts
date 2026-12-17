/**
 * Heapsort in-place dengan Max-Heap.
 * Build-Heap bottom-up berjalan dalam Theta(n); fase ekstraksi Theta(n log n).
 */
export function heapSort(arr: number[]): void {
  const n = arr.length;
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    siftDownMax(arr, i, n);
  }
  for (let end = n - 1; end > 0; end--) {
    const tmp = arr[0]!;
    arr[0] = arr[end]!;
    arr[end] = tmp;
    siftDownMax(arr, 0, end);
  }
}

function siftDownMax(arr: number[], root: number, heapSize: number): void {
  let idx = root;
  while (true) {
    const left = idx * 2 + 1;
    if (left >= heapSize) {
      break;
    }
    let largest = left;
    const right = left + 1;
    if (right < heapSize && arr[right]! > arr[left]!) {
      largest = right;
    }
    if (arr[idx]! >= arr[largest]!) {
      break;
    }
    const tmp = arr[idx]!;
    arr[idx] = arr[largest]!;
    arr[largest] = tmp;
    idx = largest;
  }
}
