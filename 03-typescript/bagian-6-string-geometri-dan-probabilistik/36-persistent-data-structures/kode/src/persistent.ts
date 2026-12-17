/**
 * Persistent Segment Tree dengan Path Copying pada array paralel arena:
 * setiap update membentuk versi baru hanya dengan mengalokasikan O(log N) simpul baru.
 */
export class PersistentSegmentTree {
  private readonly n: number;
  private readonly sums: number[] = [];
  private readonly lefts: number[] = [];
  private readonly rights: number[] = [];
  private readonly roots: number[] = [];

  public constructor(initial: readonly number[]) {
    if (initial.length === 0) {
      throw new RangeError('Array awal tidak boleh kosong.');
    }
    this.n = initial.length;
    this.roots.push(this.build(initial, 0, this.n - 1));
  }

  public get versionCount(): number {
    return this.roots.length;
  }

  public get totalNodes(): number {
    return this.sums.length;
  }

  public update(baseVersion: number, index: number, newValue: number): number {
    this.validateVersion(baseVersion);
    if (index < 0 || index >= this.n) {
      throw new RangeError(`index di luar batas: ${index}`);
    }
    const newRoot = this.updateNode(this.roots[baseVersion]!, 0, this.n - 1, index, newValue);
    this.roots.push(newRoot);
    return this.roots.length - 1;
  }

  public rangeSum(version: number, left: number, right: number): number {
    this.validateVersion(version);
    if (left < 0 || right >= this.n || left > right) {
      throw new RangeError(`Range tidak valid: [${left}, ${right}]`);
    }
    return this.queryNode(this.roots[version]!, 0, this.n - 1, left, right);
  }

  private allocNode(sum: number, left: number, right: number): number {
    const idx = this.sums.length;
    this.sums.push(sum);
    this.lefts.push(left);
    this.rights.push(right);
    return idx;
  }

  private build(initial: readonly number[], l: number, r: number): number {
    if (l === r) {
      return this.allocNode(initial[l]!, -1, -1);
    }
    const mid = l + ((r - l) >>> 1);
    const lc = this.build(initial, l, mid);
    const rc = this.build(initial, mid + 1, r);
    return this.allocNode(this.sums[lc]! + this.sums[rc]!, lc, rc);
  }

  private updateNode(
    nodeIdx: number,
    l: number,
    r: number,
    targetIdx: number,
    newValue: number
  ): number {
    if (l === r) {
      return this.allocNode(newValue, -1, -1);
    }
    const mid = l + ((r - l) >>> 1);
    let lc = this.lefts[nodeIdx]!;
    let rc = this.rights[nodeIdx]!;
    if (targetIdx <= mid) {
      lc = this.updateNode(lc, l, mid, targetIdx, newValue);
    } else {
      rc = this.updateNode(rc, mid + 1, r, targetIdx, newValue);
    }
    return this.allocNode(this.sums[lc]! + this.sums[rc]!, lc, rc);
  }

  private queryNode(nodeIdx: number, l: number, r: number, ql: number, qr: number): number {
    if (ql <= l && r <= qr) return this.sums[nodeIdx]!;
    const mid = l + ((r - l) >>> 1);
    let total = 0;
    if (ql <= mid) total += this.queryNode(this.lefts[nodeIdx]!, l, mid, ql, qr);
    if (qr > mid) total += this.queryNode(this.rights[nodeIdx]!, mid + 1, r, ql, qr);
    return total;
  }

  private validateVersion(version: number): void {
    if (!Number.isInteger(version) || version < 0 || version >= this.roots.length) {
      throw new RangeError(`Versi tidak valid: ${version}`);
    }
  }
}

export class PersistentStack<T> {
  private static readonly EMPTY = new PersistentStack<never>(
    undefined as never,
    null,
    0
  );

  public readonly head: T;
  public readonly tail: PersistentStack<T> | null;
  public readonly size: number;

  private constructor(head: T, tail: PersistentStack<T> | null, size: number) {
    this.head = head;
    this.tail = tail;
    this.size = size;
  }

  public static empty<T>(): PersistentStack<T> {
    return PersistentStack.EMPTY as PersistentStack<T>;
  }

  public get isEmpty(): boolean {
    return this.size === 0;
  }

  public push(value: T): PersistentStack<T> {
    return new PersistentStack<T>(value, this, this.size + 1);
  }

  public pop(): PersistentStack<T> {
    if (this.size === 0 || this.tail === null) {
      throw new Error('Stack kosong.');
    }
    return this.tail;
  }

  public peek(): T {
    if (this.size === 0) {
      throw new Error('Stack kosong.');
    }
    return this.head;
  }
}
