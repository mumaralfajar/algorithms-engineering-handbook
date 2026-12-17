/**
 * CircularDeque<T> berbasis ring buffer dengan kapasitas selalu pangkat dua (2^k).
 * Operasi indeks memakai bitmask & (cap - 1) agar O(1) tanpa pergeseran elemen seperti Array.shift().
 */
export class CircularDeque<T> {
  private buffer: Array<T | undefined>;
  private head = 0;
  private count = 0;

  public constructor(initialCapacity = 8) {
    if (!Number.isInteger(initialCapacity) || initialCapacity < 1) {
      throw new RangeError('initialCapacity harus bilangan bulat >= 1');
    }
    let cap = 4;
    while (cap < initialCapacity) {
      cap *= 2;
    }
    this.buffer = new Array<T | undefined>(cap);
  }

  public get length(): number {
    return this.count;
  }

  public get capacity(): number {
    return this.buffer.length;
  }

  public pushBack(value: T): void {
    if (this.count === this.buffer.length) {
      this.grow();
    }
    const mask = this.buffer.length - 1;
    const tail = (this.head + this.count) & mask;
    this.buffer[tail] = value;
    this.count += 1;
  }

  public pushFront(value: T): void {
    if (this.count === this.buffer.length) {
      this.grow();
    }
    const mask = this.buffer.length - 1;
    this.head = (this.head - 1) & mask;
    this.buffer[this.head] = value;
    this.count += 1;
  }

  public popFront(): T {
    if (this.count === 0) {
      throw new RangeError('CircularDeque kosong');
    }
    const value = this.buffer[this.head] as T;
    this.buffer[this.head] = undefined;
    this.head = (this.head + 1) & (this.buffer.length - 1);
    this.count -= 1;
    return value;
  }

  public popBack(): T {
    if (this.count === 0) {
      throw new RangeError('CircularDeque kosong');
    }
    const tailIdx = (this.head + this.count - 1) & (this.buffer.length - 1);
    const value = this.buffer[tailIdx] as T;
    this.buffer[tailIdx] = undefined;
    this.count -= 1;
    return value;
  }

  public peekFront(): T {
    if (this.count === 0) {
      throw new RangeError('CircularDeque kosong');
    }
    return this.buffer[this.head] as T;
  }

  public peekBack(): T {
    if (this.count === 0) {
      throw new RangeError('CircularDeque kosong');
    }
    const tailIdx = (this.head + this.count - 1) & (this.buffer.length - 1);
    return this.buffer[tailIdx] as T;
  }

  public toArray(): T[] {
    const mask = this.buffer.length - 1;
    const out = new Array<T>(this.count);
    for (let i = 0; i < this.count; i++) {
      out[i] = this.buffer[(this.head + i) & mask] as T;
    }
    return out;
  }

  public assertInvariants(): void {
    const cap = this.buffer.length;
    if ((cap & (cap - 1)) !== 0) {
      throw new Error(`Invariant gagal: kapasitas ${cap} bukan pangkat dua`);
    }
    if (this.count < 0 || this.count > cap) {
      throw new Error(`Invariant gagal: count=${this.count}, cap=${cap}`);
    }
    if (this.head < 0 || this.head >= cap) {
      throw new Error(`Invariant gagal: head=${this.head} di luar [0, ${cap})`);
    }
  }

  private grow(): void {
    const oldCap = this.buffer.length;
    const newCap = oldCap * 2;
    const next = new Array<T | undefined>(newCap);
    const mask = oldCap - 1;
    for (let i = 0; i < this.count; i++) {
      next[i] = this.buffer[(this.head + i) & mask];
    }
    this.buffer = next;
    this.head = 0;
  }
}
