/**
 * Min-Heap berkapasitas maksimum k untuk mempertahankan Top-K elemen terbaik
 * dalam O(N log K) waktu dan O(K) ruang tanpa mengurutkan seluruh N kandidat.
 *
 * compare(a, b) harus mengembalikan:
 * - nilai < 0 jika prioritas a lebih rendah dari b (a lebih dekat ke root Min-Heap)
 * - nilai > 0 jika prioritas a lebih tinggi dari b
 * - 0 jika setara
 */
export class TopKMinHeap<T> {
  private readonly capacity: number;
  private readonly compare: (a: T, b: T) => number;
  private readonly heap: T[] = [];

  public constructor(capacity: number, compare: (a: T, b: T) => number) {
    if (!Number.isInteger(capacity) || capacity <= 0) {
      throw new RangeError(`capacity harus bilangan bulat positif: ${capacity}`);
    }
    this.capacity = capacity;
    this.compare = compare;
  }

  public get size(): number {
    return this.heap.length;
  }

  public push(item: T): void {
    if (this.heap.length < this.capacity) {
      this.heap.push(item);
      this.siftUp(this.heap.length - 1);
      return;
    }

    const root = this.heap[0]!;
    if (this.compare(item, root) > 0) {
      this.heap[0] = item;
      this.siftDown(0);
    }
  }

  /**
   * Mengembalikan salinan elemen terurut dari prioritas tertinggi ke terendah.
   */
  public toSortedDescending(): T[] {
    return [...this.heap].sort((a, b) => this.compare(b, a));
  }

  public assertInvariants(): void {
    if (this.heap.length > this.capacity) {
      throw new Error(`Ukuran heap (${this.heap.length}) melebihi kapasitas (${this.capacity}).`);
    }
    for (let i = 0; i < this.heap.length; i++) {
      const left = 2 * i + 1;
      const right = left + 1;
      if (left < this.heap.length && this.compare(this.heap[i]!, this.heap[left]!) > 0) {
        throw new Error(`Heap invariant dilanggar pada indeks ${i} vs anak kiri ${left}.`);
      }
      if (right < this.heap.length && this.compare(this.heap[i]!, this.heap[right]!) > 0) {
        throw new Error(`Heap invariant dilanggar pada indeks ${i} vs anak kanan ${right}.`);
      }
    }
  }

  private siftUp(index: number): void {
    let idx = index;
    while (idx > 0) {
      const parent = (idx - 1) >> 1;
      if (this.compare(this.heap[parent]!, this.heap[idx]!) <= 0) {
        break;
      }
      [this.heap[parent], this.heap[idx]] = [this.heap[idx]!, this.heap[parent]!];
      idx = parent;
    }
  }

  private siftDown(index: number): void {
    let idx = index;
    const n = this.heap.length;
    while (true) {
      const left = 2 * idx + 1;
      const right = left + 1;
      let smallest = idx;
      if (left < n && this.compare(this.heap[left]!, this.heap[smallest]!) < 0) {
        smallest = left;
      }
      if (right < n && this.compare(this.heap[right]!, this.heap[smallest]!) < 0) {
        smallest = right;
      }
      if (smallest === idx) {
        break;
      }
      [this.heap[idx], this.heap[smallest]] = [this.heap[smallest]!, this.heap[idx]!];
      idx = smallest;
    }
  }
}
