/**
 * Fenwick Tree (Binary Indexed Tree) berbasis Int32Array dengan operasi i & -i.
 */
export class FenwickTree {
  public readonly length: number;
  private readonly bit: Int32Array;

  public constructor(lengthOrInitial: number | readonly number[]) {
    if (typeof lengthOrInitial === 'number') {
      if (!Number.isInteger(lengthOrInitial) || lengthOrInitial < 1) {
        throw new RangeError('length harus bilangan bulat >= 1');
      }
      this.length = lengthOrInitial;
      this.bit = new Int32Array(this.length + 1);
    } else {
      if (lengthOrInitial.length < 1) {
        throw new RangeError('Array awal tidak boleh kosong');
      }
      this.length = lengthOrInitial.length;
      this.bit = new Int32Array(this.length + 1);
      for (let i = 0; i < this.length; i++) {
        this.bit[i + 1] = this.bit[i + 1]! + lengthOrInitial[i]!;
        const parent = i + 1 + ((i + 1) & -(i + 1));
        if (parent <= this.length) {
          this.bit[parent] = this.bit[parent]! + this.bit[i + 1]!;
        }
      }
    }
  }

  public add(zeroBasedIndex: number, delta: number): void {
    if (!Number.isInteger(zeroBasedIndex) || zeroBasedIndex < 0 || zeroBasedIndex >= this.length) {
      throw new RangeError(`Indeks di luar batas: ${zeroBasedIndex}`);
    }
    for (let i = zeroBasedIndex + 1; i <= this.length; i += i & -i) {
      this.bit[i] = this.bit[i]! + delta;
    }
  }

  public prefixSum(zeroBasedInclusiveEnd: number): number {
    if (
      !Number.isInteger(zeroBasedInclusiveEnd) ||
      zeroBasedInclusiveEnd < 0 ||
      zeroBasedInclusiveEnd >= this.length
    ) {
      throw new RangeError(`Indeks di luar batas: ${zeroBasedInclusiveEnd}`);
    }
    let sum = 0;
    for (let i = zeroBasedInclusiveEnd + 1; i > 0; i -= i & -i) {
      sum += this.bit[i]!;
    }
    return sum;
  }

  public rangeSum(left: number, right: number): number {
    if (!Number.isInteger(left) || !Number.isInteger(right) || left < 0 || right >= this.length || left > right) {
      throw new RangeError(`Rentang [${left}, ${right}] tidak valid`);
    }
    return this.prefixSum(right) - (left === 0 ? 0 : this.prefixSum(left - 1));
  }

  public lowerBoundPrefix(target: number): number {
    if (target <= 0) return 0;
    let idx = 0;
    let acc = 0;
    let maxBit = 1;
    while ((maxBit << 1) <= this.length) maxBit <<= 1;

    for (let step = maxBit; step > 0; step >>= 1) {
      const next = idx + step;
      if (next <= this.length && acc + this.bit[next]! < target) {
        acc += this.bit[next]!;
        idx = next;
      }
    }
    return idx;
  }
}
