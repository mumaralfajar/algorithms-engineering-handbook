export interface WorkSpanStats {
  readonly workOps: number;
  readonly spanOps: number;
}

function insertionSortRange(data: Int32Array, left: number, right: number): number {
  let ops = 0;
  for (let i = left + 1; i < right; i++) {
    const key = data[i]!;
    let j = i - 1;
    while (j >= left && data[j]! > key) {
      data[j + 1] = data[j]!;
      j--;
      ops++;
    }
    data[j + 1] = key;
    ops++;
  }
  return ops;
}

function mergeRange(data: Int32Array, aux: Int32Array, left: number, mid: number, right: number): number {
  for (let idx = left; idx < right; idx++) {
    aux[idx] = data[idx]!;
  }
  let i = left;
  let j = mid;
  let k = left;
  while (i < mid && j < right) {
    if (aux[i]! <= aux[j]!) {
      data[k++] = aux[i++]!;
    } else {
      data[k++] = aux[j++]!;
    }
  }
  while (i < mid) {
    data[k++] = aux[i++]!;
  }
  while (j < right) {
    data[k++] = aux[j++]!;
  }
  return right - left;
}

/**
 * Divide-and-Conquer Merge Sort dengan pelacakan Work (T_1) dan Span (T_infinity).
 */
export function divideAndConquerMergeSort(data: Int32Array, threshold = 32): WorkSpanStats {
  if (threshold <= 0) {
    throw new RangeError('threshold harus > 0.');
  }
  if (data.length <= 1) {
    return { workOps: 0, spanOps: 0 };
  }
  const aux = new Int32Array(data.length);

  function sort(left: number, right: number): WorkSpanStats {
    const len = right - left;
    if (len <= threshold) {
      const ops = insertionSortRange(data, left, right);
      return { workOps: ops, spanOps: ops };
    }
    const mid = left + (len >>> 1);
    const lStats = sort(left, mid);
    const rStats = sort(mid, right);
    const mergeOps = mergeRange(data, aux, left, mid, right);
    return {
      workOps: lStats.workOps + rStats.workOps + mergeOps,
      spanOps: Math.max(lStats.spanOps, rStats.spanOps) + mergeOps,
    };
  }

  return sort(0, data.length);
}

/**
 * Treiber Lock-Free Stack di atas SharedArrayBuffer & Int32Array menggunakan Atomics.compareExchange
 * dengan ABA version tag 16-bit pada slot head.
 *
 * Layout Int32Array:
 * - index 0: head = (abaTag << 16) | nodeIndex  (EMPTY_IDX = 0xFFFF)
 * - index 1: bump allocator counter untuk node berikutnya
 * - index 2 + 2*k: value[k], index 2 + 2*k + 1: nextIdx[k]
 */
export class SharedAtomicTreiberStack {
  private static readonly HEAD_SLOT = 0;
  private static readonly ALLOC_SLOT = 1;
  private static readonly HEADER_SLOTS = 2;
  private static readonly EMPTY_IDX = 0xffff;

  private readonly view: Int32Array;
  private readonly capacity: number;

  public constructor(capacity: number) {
    if (!Number.isInteger(capacity) || capacity <= 0 || capacity >= SharedAtomicTreiberStack.EMPTY_IDX) {
      throw new RangeError('capacity harus berada di antara 1..65534.');
    }
    this.capacity = capacity;
    const totalInts = SharedAtomicTreiberStack.HEADER_SLOTS + capacity * 2;
    const sab = new SharedArrayBuffer(totalInts * Int32Array.BYTES_PER_ELEMENT);
    this.view = new Int32Array(sab);
    Atomics.store(this.view, SharedAtomicTreiberStack.HEAD_SLOT, SharedAtomicTreiberStack.EMPTY_IDX);
    Atomics.store(this.view, SharedAtomicTreiberStack.ALLOC_SLOT, 0);
  }

  public get buffer(): SharedArrayBuffer {
    return this.view.buffer as SharedArrayBuffer;
  }

  public push(value: number): boolean {
    const nodeIdx = Atomics.add(this.view, SharedAtomicTreiberStack.ALLOC_SLOT, 1);
    if (nodeIdx >= this.capacity) {
      return false;
    }
    const base = SharedAtomicTreiberStack.HEADER_SLOTS + nodeIdx * 2;
    Atomics.store(this.view, base, value | 0);

    while (true) {
      const oldHead = Atomics.load(this.view, SharedAtomicTreiberStack.HEAD_SLOT);
      const oldIdx = oldHead & 0xffff;
      const oldTag = (oldHead >>> 16) & 0x7fff;
      Atomics.store(this.view, base + 1, oldIdx);
      const newTag = (oldTag + 1) & 0x7fff;
      const newHead = (newTag << 16) | (nodeIdx & 0xffff);
      if (Atomics.compareExchange(this.view, SharedAtomicTreiberStack.HEAD_SLOT, oldHead, newHead) === oldHead) {
        return true;
      }
    }
  }

  public pop(): number | undefined {
    while (true) {
      const oldHead = Atomics.load(this.view, SharedAtomicTreiberStack.HEAD_SLOT);
      const oldIdx = oldHead & 0xffff;
      if (oldIdx === SharedAtomicTreiberStack.EMPTY_IDX) {
        return undefined;
      }
      const oldTag = (oldHead >>> 16) & 0x7fff;
      const base = SharedAtomicTreiberStack.HEADER_SLOTS + oldIdx * 2;
      const value = Atomics.load(this.view, base);
      const nextIdx = Atomics.load(this.view, base + 1) & 0xffff;
      const newTag = (oldTag + 1) & 0x7fff;
      const newHead = (newTag << 16) | nextIdx;
      if (Atomics.compareExchange(this.view, SharedAtomicTreiberStack.HEAD_SLOT, oldHead, newHead) === oldHead) {
        return value;
      }
    }
  }

  public isEmpty(): boolean {
    const head = Atomics.load(this.view, SharedAtomicTreiberStack.HEAD_SLOT);
    return (head & 0xffff) === SharedAtomicTreiberStack.EMPTY_IDX;
  }

  public headVersionTag(): number {
    const head = Atomics.load(this.view, SharedAtomicTreiberStack.HEAD_SLOT);
    return (head >>> 16) & 0x7fff;
  }
}
