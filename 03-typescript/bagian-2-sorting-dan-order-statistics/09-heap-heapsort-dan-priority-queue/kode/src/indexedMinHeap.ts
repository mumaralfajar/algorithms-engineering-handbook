/**
 * Indexed Min-Heap untuk ID integer [0, maxId) dengan operasi decreaseKey O(log n).
 * Menyimpan posisi balik keyToPos dalam Int32Array untuk pemetaan O(1).
 */
export class IndexedMinHeap {
  private readonly keys: Int32Array;
  private readonly heap: Int32Array;
  private readonly keyToPos: Int32Array;
  private count = 0;

  public constructor(maxIds: number) {
    if (!Number.isInteger(maxIds) || maxIds < 1) {
      throw new RangeError('maxIds harus bilangan bulat >= 1');
    }
    this.keys = new Int32Array(maxIds);
    this.heap = new Int32Array(maxIds);
    this.keyToPos = new Int32Array(maxIds).fill(-1);
  }

  public get length(): number {
    return this.count;
  }

  public contains(id: number): boolean {
    return id >= 0 && id < this.keyToPos.length && this.keyToPos[id] !== -1;
  }

  public pushOrDecrease(id: number, key: number): void {
    if (id < 0 || id >= this.keyToPos.length) {
      throw new RangeError(`ID di luar batas: ${id}`);
    }
    const pos = this.keyToPos[id]!;
    if (pos === -1) {
      this.keys[id] = key;
      this.heap[this.count] = id;
      this.keyToPos[id] = this.count;
      this.siftUp(this.count);
      this.count += 1;
      return;
    }
    if (key < this.keys[id]!) {
      this.keys[id] = key;
      this.siftUp(pos);
    }
  }

  public decreaseKey(id: number, newKey: number): void {
    const pos = this.keyToPos[id];
    if (pos === undefined || pos === -1) {
      throw new Error(`ID ${id} tidak ada di dalam heap`);
    }
    if (newKey > this.keys[id]!) {
      throw new RangeError('newKey harus <= key saat ini');
    }
    this.keys[id] = newKey;
    this.siftUp(pos);
  }

  public popMin(): { id: number; key: number } {
    if (this.count === 0) {
      throw new RangeError('IndexedMinHeap kosong');
    }
    const minId = this.heap[0]!;
    const minKey = this.keys[minId]!;
    this.count -= 1;
    if (this.count > 0) {
      const lastId = this.heap[this.count]!;
      this.heap[0] = lastId;
      this.keyToPos[lastId] = 0;
      this.siftDown(0);
    }
    this.keyToPos[minId] = -1;
    return { id: minId, key: minKey };
  }

  public assertInvariants(): void {
    for (let i = 0; i < this.count; i++) {
      const id = this.heap[i]!;
      if (this.keyToPos[id] !== i) {
        throw new Error(`Invariant keyToPos gagal untuk id=${id}`);
      }
      if (i > 0) {
        const parentId = this.heap[(i - 1) >>> 1]!;
        if (this.keys[parentId]! > this.keys[id]!) {
          throw new Error(`Invariant heap-order gagal pada posisi ${i}`);
        }
      }
    }
  }

  private siftUp(pos: number): void {
    const id = this.heap[pos]!;
    const key = this.keys[id]!;
    while (pos > 0) {
      const parentPos = (pos - 1) >>> 1;
      const parentId = this.heap[parentPos]!;
      if (this.keys[parentId]! <= key) {
        break;
      }
      this.heap[pos] = parentId;
      this.keyToPos[parentId] = pos;
      pos = parentPos;
    }
    this.heap[pos] = id;
    this.keyToPos[id] = pos;
  }

  private siftDown(pos: number): void {
    const id = this.heap[pos]!;
    const key = this.keys[id]!;
    while (true) {
      const left = pos * 2 + 1;
      if (left >= this.count) {
        break;
      }
      let best = left;
      const right = left + 1;
      if (right < this.count && this.keys[this.heap[right]!]! < this.keys[this.heap[left]!]!) {
        best = right;
      }
      const bestId = this.heap[best]!;
      if (key <= this.keys[bestId]!) {
        break;
      }
      this.heap[pos] = bestId;
      this.keyToPos[bestId] = pos;
      pos = best;
    }
    this.heap[pos] = id;
    this.keyToPos[id] = pos;
  }
}
