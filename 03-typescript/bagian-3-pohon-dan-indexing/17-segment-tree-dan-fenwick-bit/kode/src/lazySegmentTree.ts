export class LazySegmentTree {
  public readonly length: number;
  private readonly sum: Float64Array;
  private readonly max: Float64Array;
  private readonly lazy: Float64Array;

  public constructor(initial: readonly number[]) {
    if (initial.length === 0) {
      throw new RangeError('Array awal tidak boleh kosong');
    }
    this.length = initial.length;
    this.sum = new Float64Array(4 * this.length);
    this.max = new Float64Array(4 * this.length);
    this.lazy = new Float64Array(4 * this.length);
    this.build(1, 0, this.length - 1, initial);
  }

  public rangeAdd(left: number, right: number, delta: number): void {
    this.validateRange(left, right);
    this.addRange(1, 0, this.length - 1, left, right, delta);
  }

  public querySum(left: number, right: number): number {
    this.validateRange(left, right);
    return this.sumRange(1, 0, this.length - 1, left, right);
  }

  public queryMax(left: number, right: number): number {
    this.validateRange(left, right);
    return this.maxRange(1, 0, this.length - 1, left, right);
  }

  private build(node: number, start: number, end: number, initial: readonly number[]): void {
    if (start === end) {
      this.sum[node] = initial[start]!;
      this.max[node] = initial[start]!;
      return;
    }
    const mid = start + ((end - start) >>> 1);
    this.build(node * 2, start, mid, initial);
    this.build(node * 2 + 1, mid + 1, end, initial);
    this.pull(node);
  }

  private apply(node: number, start: number, end: number, delta: number): void {
    this.sum[node] = this.sum[node]! + delta * (end - start + 1);
    this.max[node] = this.max[node]! + delta;
    this.lazy[node] = this.lazy[node]! + delta;
  }

  private push(node: number, start: number, end: number): void {
    const tag = this.lazy[node]!;
    if (tag === 0 || start === end) return;
    const mid = start + ((end - start) >>> 1);
    this.apply(node * 2, start, mid, tag);
    this.apply(node * 2 + 1, mid + 1, end, tag);
    this.lazy[node] = 0;
  }

  private pull(node: number): void {
    this.sum[node] = this.sum[node * 2]! + this.sum[node * 2 + 1]!;
    this.max[node] = Math.max(this.max[node * 2]!, this.max[node * 2 + 1]!);
  }

  private addRange(
    node: number,
    start: number,
    end: number,
    ql: number,
    qr: number,
    delta: number
  ): void {
    if (ql <= start && end <= qr) {
      this.apply(node, start, end, delta);
      return;
    }
    this.push(node, start, end);
    const mid = start + ((end - start) >>> 1);
    if (ql <= mid) this.addRange(node * 2, start, mid, ql, qr, delta);
    if (qr > mid) this.addRange(node * 2 + 1, mid + 1, end, ql, qr, delta);
    this.pull(node);
  }

  private sumRange(node: number, start: number, end: number, ql: number, qr: number): number {
    if (ql <= start && end <= qr) return this.sum[node]!;
    this.push(node, start, end);
    const mid = start + ((end - start) >>> 1);
    let res = 0;
    if (ql <= mid) res += this.sumRange(node * 2, start, mid, ql, qr);
    if (qr > mid) res += this.sumRange(node * 2 + 1, mid + 1, end, ql, qr);
    return res;
  }

  private maxRange(node: number, start: number, end: number, ql: number, qr: number): number {
    if (ql <= start && end <= qr) return this.max[node]!;
    this.push(node, start, end);
    const mid = start + ((end - start) >>> 1);
    let res = -Infinity;
    if (ql <= mid) res = Math.max(res, this.maxRange(node * 2, start, mid, ql, qr));
    if (qr > mid) res = Math.max(res, this.maxRange(node * 2 + 1, mid + 1, end, ql, qr));
    return res;
  }

  private validateRange(left: number, right: number): void {
    if (!Number.isInteger(left) || !Number.isInteger(right) || left < 0 || right >= this.length || left > right) {
      throw new RangeError(`Rentang [${left}, ${right}] tidak valid`);
    }
  }
}
