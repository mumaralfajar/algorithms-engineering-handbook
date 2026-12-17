class AvlNode<K, V> {
  public key: K;
  public value: V;
  public left: AvlNode<K, V> | null = null;
  public right: AvlNode<K, V> | null = null;
  public height = 1;

  public constructor(key: K, value: V) {
    this.key = key;
    this.value = value;
  }
}

export class AvlTree<K, V> {
  private root: AvlNode<K, V> | null = null;
  private count = 0;
  private readonly compare: (a: K, b: K) => number;

  public constructor(compare: (a: K, b: K) => number) {
    this.compare = compare;
  }

  public get length(): number {
    return this.count;
  }

  public get height(): number {
    return this.heightOf(this.root);
  }

  public insert(key: K, value: V): void {
    const state = { inserted: false };
    this.root = this.insertNode(this.root, key, value, state);
    if (state.inserted) this.count += 1;
  }

  public get(key: K): V | undefined {
    let curr = this.root;
    while (curr !== null) {
      const cmp = this.compare(key, curr.key);
      if (cmp < 0) curr = curr.left;
      else if (cmp > 0) curr = curr.right;
      else return curr.value;
    }
    return undefined;
  }

  public remove(key: K): boolean {
    const state = { removed: false };
    this.root = this.removeNode(this.root, key, state);
    if (state.removed) this.count -= 1;
    return state.removed;
  }

  public assertInvariants(): void {
    const counted = this.verify(this.root, undefined, undefined);
    if (counted !== this.count) {
      throw new Error(`Invariant length gagal: ${counted} != ${this.count}`);
    }
  }

  private heightOf(n: AvlNode<K, V> | null): number {
    return n === null ? 0 : n.height;
  }

  private balanceFactor(n: AvlNode<K, V> | null): number {
    return n === null ? 0 : this.heightOf(n.left) - this.heightOf(n.right);
  }

  private updateHeight(n: AvlNode<K, V>): void {
    n.height = 1 + Math.max(this.heightOf(n.left), this.heightOf(n.right));
  }

  private rotateRight(y: AvlNode<K, V>): AvlNode<K, V> {
    const x = y.left!;
    const t2 = x.right;
    x.right = y;
    y.left = t2;
    this.updateHeight(y);
    this.updateHeight(x);
    return x;
  }

  private rotateLeft(x: AvlNode<K, V>): AvlNode<K, V> {
    const y = x.right!;
    const t2 = y.left;
    y.left = x;
    x.right = t2;
    this.updateHeight(x);
    this.updateHeight(y);
    return y;
  }

  private rebalance(n: AvlNode<K, V>): AvlNode<K, V> {
    this.updateHeight(n);
    const bf = this.balanceFactor(n);
    if (bf > 1) {
      if (this.balanceFactor(n.left) < 0) {
        n.left = this.rotateLeft(n.left!);
      }
      return this.rotateRight(n);
    }
    if (bf < -1) {
      if (this.balanceFactor(n.right) > 0) {
        n.right = this.rotateRight(n.right!);
      }
      return this.rotateLeft(n);
    }
    return n;
  }

  private insertNode(
    n: AvlNode<K, V> | null,
    key: K,
    value: V,
    state: { inserted: boolean }
  ): AvlNode<K, V> {
    if (n === null) {
      state.inserted = true;
      return new AvlNode(key, value);
    }
    const cmp = this.compare(key, n.key);
    if (cmp < 0) n.left = this.insertNode(n.left, key, value, state);
    else if (cmp > 0) n.right = this.insertNode(n.right, key, value, state);
    else {
      n.value = value;
      return n;
    }
    return this.rebalance(n);
  }

  private removeNode(
    n: AvlNode<K, V> | null,
    key: K,
    state: { removed: boolean }
  ): AvlNode<K, V> | null {
    if (n === null) return null;
    const cmp = this.compare(key, n.key);
    if (cmp < 0) {
      n.left = this.removeNode(n.left, key, state);
    } else if (cmp > 0) {
      n.right = this.removeNode(n.right, key, state);
    } else {
      state.removed = true;
      if (n.left === null) return n.right;
      if (n.right === null) return n.left;
      let minRight = n.right;
      while (minRight.left !== null) minRight = minRight.left;
      n.key = minRight.key;
      n.value = minRight.value;
      n.right = this.removeNode(n.right, minRight.key, { removed: false });
    }
    return this.rebalance(n);
  }

  private verify(n: AvlNode<K, V> | null, min: K | undefined, max: K | undefined): number {
    if (n === null) return 0;
    if (min !== undefined && this.compare(n.key, min) <= 0) {
      throw new Error('BST invariant dilanggar');
    }
    if (max !== undefined && this.compare(n.key, max) >= 0) {
      throw new Error('BST invariant dilanggar');
    }
    const left = this.verify(n.left, min, n.key);
    const right = this.verify(n.right, n.key, max);
    const expH = 1 + Math.max(this.heightOf(n.left), this.heightOf(n.right));
    if (n.height !== expH) {
      throw new Error('Height invariant AVL gagal');
    }
    const bf = this.balanceFactor(n);
    if (bf < -1 || bf > 1) {
      throw new Error(`Balance factor AVL dilanggar: ${bf}`);
    }
    return 1 + left + right;
  }
}
