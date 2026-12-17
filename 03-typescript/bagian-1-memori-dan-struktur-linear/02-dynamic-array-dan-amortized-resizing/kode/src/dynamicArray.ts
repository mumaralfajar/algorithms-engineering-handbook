/**
 * DynamicArray<T> dengan strategi 2x doubling saat penuh
 * dan quarter-shrinking (kapasitas dibelah dua saat length <= capacity / 4).
 */
export class DynamicArray<T> {
  private buffer: Array<T | undefined>;
  private count = 0;
  private resizeCopies = 0;

  public constructor(initialCapacity = 4) {
    if (!Number.isInteger(initialCapacity) || initialCapacity < 1) {
      throw new RangeError('initialCapacity harus bilangan bulat >= 1');
    }
    this.buffer = new Array<T | undefined>(initialCapacity);
  }

  public get length(): number {
    return this.count;
  }

  public get capacity(): number {
    return this.buffer.length;
  }

  public get copyCount(): number {
    return this.resizeCopies;
  }

  public push(value: T): void {
    if (this.count === this.buffer.length) {
      this.resize(this.buffer.length * 2);
    }
    this.buffer[this.count] = value;
    this.count += 1;
  }

  public pop(): T {
    if (this.count === 0) {
      throw new RangeError('Tidak dapat pop dari DynamicArray kosong');
    }
    this.count -= 1;
    const value = this.buffer[this.count] as T;
    this.buffer[this.count] = undefined;

    if (this.buffer.length > 4 && this.count <= Math.floor(this.buffer.length / 4)) {
      this.resize(Math.max(4, Math.floor(this.buffer.length / 2)));
    }
    return value;
  }

  public get(index: number): T {
    this.checkBounds(index);
    return this.buffer[index] as T;
  }

  public set(index: number, value: T): void {
    this.checkBounds(index);
    this.buffer[index] = value;
  }

  public toArray(): T[] {
    const result = new Array<T>(this.count);
    for (let i = 0; i < this.count; i++) {
      result[i] = this.buffer[i] as T;
    }
    return result;
  }

  public assertInvariants(): void {
    if (this.count < 0 || this.count > this.buffer.length) {
      throw new Error(`Invariant gagal: count=${this.count}, capacity=${this.buffer.length}`);
    }
    if (this.buffer.length < 4 && this.count > 0) {
      throw new Error(`Invariant gagal: kapasitas minimal 4 dilanggar (${this.buffer.length})`);
    }
    if (this.buffer.length > 4 && this.count < Math.floor(this.buffer.length / 4)) {
      throw new Error(
        `Invariant gagal: faktor isi terlalu rendah (${this.count}/${this.buffer.length})`
      );
    }
    for (let i = this.count; i < this.buffer.length; i++) {
      if (this.buffer[i] !== undefined) {
        throw new Error(`Invariant gagal: slot tidak terpakai ${i} masih menyimpan referensi`);
      }
    }
  }

  private resize(newCapacity: number): void {
    const next = new Array<T | undefined>(newCapacity);
    for (let i = 0; i < this.count; i++) {
      next[i] = this.buffer[i];
    }
    this.resizeCopies += this.count;
    this.buffer = next;
  }

  private checkBounds(index: number): void {
    if (!Number.isInteger(index) || index < 0 || index >= this.count) {
      throw new RangeError(`Indeks di luar batas: ${index} (length=${this.count})`);
    }
  }
}
