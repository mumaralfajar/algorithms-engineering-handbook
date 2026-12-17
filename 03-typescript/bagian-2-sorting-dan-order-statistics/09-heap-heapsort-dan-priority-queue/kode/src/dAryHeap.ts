/**
 * d-ary Min-Heap generik dengan arity d >= 2.
 * Setiap node i memiliki hingga d anak di indeks d*i + 1 .. d*i + d.
 */
export class DAryMinHeap<T> {
  private readonly arity: number;
  private readonly compare: (a: T, b: T) => number;
  private readonly data: T[] = [];

  public constructor(arity: number, compare: (a: T, b: T) => number) {
    if (!Number.isInteger(arity) || arity < 2) {
      throw new RangeError('arity d harus bilangan bulat >= 2');
    }
    this.arity = arity;
    this.compare = compare;
  }

  public get length(): number {
    return this.data.length;
  }

  public peek(): T {
    if (this.data.length === 0) {
      throw new RangeError('DAryMinHeap kosong');
    }
    return this.data[0]!;
  }

  public push(value: T): void {
    this.data.push(value);
    this.siftUp(this.data.length - 1);
  }

  public pop(): T {
    if (this.data.length === 0) {
      throw new RangeError('DAryMinHeap kosong');
    }
    const min = this.data[0]!;
    const last = this.data.pop()!;
    if (this.data.length > 0) {
      this.data[0] = last;
      this.siftDown(0);
    }
    return min;
  }

  public assertInvariants(): void {
    for (let i = 1; i < this.data.length; i++) {
      const parent = Math.floor((i - 1) / this.arity);
      if (this.compare(this.data[parent]!, this.data[i]!) > 0) {
        throw new Error(`Invariant d-ary heap gagal pada indeks ${i}`);
      }
    }
  }

  private siftUp(idx: number): void {
    const val = this.data[idx]!;
    while (idx > 0) {
      const parent = Math.floor((idx - 1) / this.arity);
      if (this.compare(this.data[parent]!, val) <= 0) {
        break;
      }
      this.data[idx] = this.data[parent]!;
      idx = parent;
    }
    this.data[idx] = val;
  }

  private siftDown(idx: number): void {
    const n = this.data.length;
    const val = this.data[idx]!;
    while (true) {
      const firstChild = idx * this.arity + 1;
      if (firstChild >= n) {
        break;
      }
      let bestChild = firstChild;
      const lastChild = Math.min(n, firstChild + this.arity);
      for (let c = firstChild + 1; c < lastChild; c++) {
        if (this.compare(this.data[c]!, this.data[bestChild]!) < 0) {
          bestChild = c;
        }
      }
      if (this.compare(val, this.data[bestChild]!) <= 0) {
        break;
      }
      this.data[idx] = this.data[bestChild]!;
      idx = bestChild;
    }
    this.data[idx] = val;
  }
}
