class RbNode<K, V> {
  public key: K;
  public value: V;
  public red: boolean;
  public left!: RbNode<K, V>;
  public right!: RbNode<K, V>;
  public parent!: RbNode<K, V>;

  public constructor(key: K, value: V, red: boolean) {
    this.key = key;
    this.value = value;
    this.red = red;
  }
}

export class RedBlackTree<K, V> {
  private readonly nil: RbNode<K, V>;
  private root: RbNode<K, V>;
  private count = 0;
  private readonly compare: (a: K, b: K) => number;

  public constructor(compare: (a: K, b: K) => number) {
    this.compare = compare;
    this.nil = new RbNode<K, V>(undefined as K, undefined as V, false);
    this.nil.left = this.nil;
    this.nil.right = this.nil;
    this.nil.parent = this.nil;
    this.root = this.nil;
  }

  public get length(): number {
    return this.count;
  }

  public get height(): number {
    return this.computeHeight(this.root);
  }

  public get blackHeight(): number {
    let bh = 0;
    let curr = this.root;
    while (curr !== this.nil) {
      if (!curr.red) bh += 1;
      curr = curr.left;
    }
    return bh;
  }

  public insert(key: K, value: V): void {
    let y = this.nil;
    let x = this.root;
    while (x !== this.nil) {
      y = x;
      const cmp = this.compare(key, x.key);
      if (cmp < 0) x = x.left;
      else if (cmp > 0) x = x.right;
      else {
        x.value = value;
        return;
      }
    }
    const z = new RbNode<K, V>(key, value, true);
    z.parent = y;
    z.left = this.nil;
    z.right = this.nil;
    if (y === this.nil) this.root = z;
    else if (this.compare(key, y.key) < 0) y.left = z;
    else y.right = z;

    this.count += 1;
    this.insertFixup(z);
  }

  public get(key: K): V | undefined {
    let curr = this.root;
    while (curr !== this.nil) {
      const cmp = this.compare(key, curr.key);
      if (cmp < 0) curr = curr.left;
      else if (cmp > 0) curr = curr.right;
      else return curr.value;
    }
    return undefined;
  }

  public remove(key: K): boolean {
    const z = this.findNode(key);
    if (z === this.nil) return false;

    let y = z;
    let yOriginalRed = y.red;
    let x: RbNode<K, V>;

    if (z.left === this.nil) {
      x = z.right;
      this.transplant(z, z.right);
    } else if (z.right === this.nil) {
      x = z.left;
      this.transplant(z, z.left);
    } else {
      y = this.minimum(z.right);
      yOriginalRed = y.red;
      x = y.right;
      if (y.parent === z) {
        x.parent = y;
      } else {
        this.transplant(y, y.right);
        y.right = z.right;
        y.right.parent = y;
      }
      this.transplant(z, y);
      y.left = z.left;
      y.left.parent = y;
      y.red = z.red;
    }

    this.count -= 1;
    if (!yOriginalRed) {
      this.deleteFixup(x);
    }
    this.nil.parent = this.nil;
    return true;
  }

  public assertInvariants(): void {
    if (this.nil.red) throw new Error('Sentinel nil harus hitam');
    if (this.root !== this.nil && this.root.red) throw new Error('Root harus hitam');
    const state = { expectedBh: -1 };
    const counted = this.verify(this.root, undefined, undefined, 0, state);
    if (counted !== this.count) {
      throw new Error(`Count mismatch: ${counted} != ${this.count}`);
    }
  }

  private findNode(key: K): RbNode<K, V> {
    let curr = this.root;
    while (curr !== this.nil) {
      const cmp = this.compare(key, curr.key);
      if (cmp < 0) curr = curr.left;
      else if (cmp > 0) curr = curr.right;
      else return curr;
    }
    return this.nil;
  }

  private minimum(n: RbNode<K, V>): RbNode<K, V> {
    while (n.left !== this.nil) n = n.left;
    return n;
  }

  private transplant(u: RbNode<K, V>, v: RbNode<K, V>): void {
    if (u.parent === this.nil) this.root = v;
    else if (u === u.parent.left) u.parent.left = v;
    else u.parent.right = v;
    v.parent = u.parent;
  }

  private rotateLeft(x: RbNode<K, V>): void {
    const y = x.right;
    x.right = y.left;
    if (y.left !== this.nil) y.left.parent = x;
    y.parent = x.parent;
    if (x.parent === this.nil) this.root = y;
    else if (x === x.parent.left) x.parent.left = y;
    else x.parent.right = y;
    y.left = x;
    x.parent = y;
  }

  private rotateRight(y: RbNode<K, V>): void {
    const x = y.left;
    y.left = x.right;
    if (x.right !== this.nil) x.right.parent = y;
    x.parent = y.parent;
    if (y.parent === this.nil) this.root = x;
    else if (y === y.parent.right) y.parent.right = x;
    else y.parent.left = x;
    x.right = y;
    y.parent = x;
  }

  private insertFixup(z: RbNode<K, V>): void {
    while (z.parent.red) {
      if (z.parent === z.parent.parent.left) {
        const y = z.parent.parent.right;
        if (y.red) {
          z.parent.red = false;
          y.red = false;
          z.parent.parent.red = true;
          z = z.parent.parent;
        } else {
          if (z === z.parent.right) {
            z = z.parent;
            this.rotateLeft(z);
          }
          z.parent.red = false;
          z.parent.parent.red = true;
          this.rotateRight(z.parent.parent);
        }
      } else {
        const y = z.parent.parent.left;
        if (y.red) {
          z.parent.red = false;
          y.red = false;
          z.parent.parent.red = true;
          z = z.parent.parent;
        } else {
          if (z === z.parent.left) {
            z = z.parent;
            this.rotateRight(z);
          }
          z.parent.red = false;
          z.parent.parent.red = true;
          this.rotateLeft(z.parent.parent);
        }
      }
    }
    this.root.red = false;
  }

  private deleteFixup(x: RbNode<K, V>): void {
    while (x !== this.root && !x.red) {
      if (x === x.parent.left) {
        let w = x.parent.right;
        if (w.red) {
          w.red = false;
          x.parent.red = true;
          this.rotateLeft(x.parent);
          w = x.parent.right;
        }
        if (!w.left.red && !w.right.red) {
          w.red = true;
          x = x.parent;
        } else {
          if (!w.right.red) {
            w.left.red = false;
            w.red = true;
            this.rotateRight(w);
            w = x.parent.right;
          }
          w.red = x.parent.red;
          x.parent.red = false;
          w.right.red = false;
          this.rotateLeft(x.parent);
          x = this.root;
        }
      } else {
        let w = x.parent.left;
        if (w.red) {
          w.red = false;
          x.parent.red = true;
          this.rotateRight(x.parent);
          w = x.parent.left;
        }
        if (!w.right.red && !w.left.red) {
          w.red = true;
          x = x.parent;
        } else {
          if (!w.left.red) {
            w.right.red = false;
            w.red = true;
            this.rotateLeft(w);
            w = x.parent.left;
          }
          w.red = x.parent.red;
          x.parent.red = false;
          w.left.red = false;
          this.rotateRight(x.parent);
          x = this.root;
        }
      }
    }
    x.red = false;
  }

  private computeHeight(n: RbNode<K, V>): number {
    if (n === this.nil) return 0;
    return 1 + Math.max(this.computeHeight(n.left), this.computeHeight(n.right));
  }

  private verify(
    n: RbNode<K, V>,
    min: K | undefined,
    max: K | undefined,
    blackSoFar: number,
    state: { expectedBh: number }
  ): number {
    if (n === this.nil) {
      if (state.expectedBh === -1) state.expectedBh = blackSoFar;
      else if (blackSoFar !== state.expectedBh) throw new Error('Black-height mismatch');
      return 0;
    }
    if (min !== undefined && this.compare(n.key, min) <= 0) throw new Error('BST invariant dilanggar');
    if (max !== undefined && this.compare(n.key, max) >= 0) throw new Error('BST invariant dilanggar');
    if (n.red && (n.left.red || n.right.red)) throw new Error('Dua node merah berurutan');
    const nextBh = blackSoFar + (n.red ? 0 : 1);
    return (
      1 +
      this.verify(n.left, min, n.key, nextBh, state) +
      this.verify(n.right, n.key, max, nextBh, state)
    );
  }
}
