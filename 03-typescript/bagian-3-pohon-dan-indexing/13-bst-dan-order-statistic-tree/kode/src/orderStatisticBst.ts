class BstNode<K, V> {
  public key: K;
  public value: V;
  public left: BstNode<K, V> | null = null;
  public right: BstNode<K, V> | null = null;
  public size = 1;

  public constructor(key: K, value: V) {
    this.key = key;
    this.value = value;
  }
}

export class OrderStatisticBst<K, V> {
  private root: BstNode<K, V> | null = null;
  private readonly compare: (a: K, b: K) => number;

  public constructor(compare: (a: K, b: K) => number) {
    this.compare = compare;
  }

  public get length(): number {
    return this.sizeOf(this.root);
  }

  public insert(key: K, value: V): void {
    this.root = this.insertNode(this.root, key, value);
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
    return state.removed;
  }

  public select(zeroBasedRank: number): { key: K; value: V } {
    if (!Number.isInteger(zeroBasedRank) || zeroBasedRank < 0 || zeroBasedRank >= this.length) {
      throw new RangeError(`Rank ${zeroBasedRank} di luar batas [0, ${this.length})`);
    }
    let curr = this.root!;
    let k = zeroBasedRank;
    while (true) {
      const leftSize = this.sizeOf(curr.left);
      if (k < leftSize) {
        curr = curr.left!;
      } else if (k > leftSize) {
        k -= leftSize + 1;
        curr = curr.right!;
      } else {
        return { key: curr.key, value: curr.value };
      }
    }
  }

  public rank(key: K): number {
    let r = 0;
    let curr = this.root;
    while (curr !== null) {
      const cmp = this.compare(key, curr.key);
      if (cmp <= 0) {
        curr = curr.left;
      } else {
        r += this.sizeOf(curr.left) + 1;
        curr = curr.right;
      }
    }
    return r;
  }

  public successor(key: K): K | undefined {
    let curr = this.root;
    let candidate: BstNode<K, V> | null = null;
    while (curr !== null) {
      if (this.compare(key, curr.key) < 0) {
        candidate = curr;
        curr = curr.left;
      } else {
        curr = curr.right;
      }
    }
    return candidate?.key;
  }

  public predecessor(key: K): K | undefined {
    let curr = this.root;
    let candidate: BstNode<K, V> | null = null;
    while (curr !== null) {
      if (this.compare(key, curr.key) > 0) {
        candidate = curr;
        curr = curr.right;
      } else {
        curr = curr.left;
      }
    }
    return candidate?.key;
  }

  public inOrderKeys(): K[] {
    const out: K[] = [];
    const visit = (node: BstNode<K, V> | null): void => {
      if (node === null) return;
      visit(node.left);
      out.push(node.key);
      visit(node.right);
    };
    visit(this.root);
    return out;
  }

  public assertInvariants(): void {
    const counted = this.verify(this.root, undefined, undefined);
    if (counted !== this.length) {
      throw new Error(`Invariant length gagal: ${counted} != ${this.length}`);
    }
  }

  private sizeOf(node: BstNode<K, V> | null): number {
    return node === null ? 0 : node.size;
  }

  private updateSize(node: BstNode<K, V>): void {
    node.size = 1 + this.sizeOf(node.left) + this.sizeOf(node.right);
  }

  private insertNode(node: BstNode<K, V> | null, key: K, value: V): BstNode<K, V> {
    if (node === null) return new BstNode(key, value);
    const cmp = this.compare(key, node.key);
    if (cmp < 0) node.left = this.insertNode(node.left, key, value);
    else if (cmp > 0) node.right = this.insertNode(node.right, key, value);
    else node.value = value;
    this.updateSize(node);
    return node;
  }

  private removeNode(
    node: BstNode<K, V> | null,
    key: K,
    state: { removed: boolean }
  ): BstNode<K, V> | null {
    if (node === null) return null;
    const cmp = this.compare(key, node.key);
    if (cmp < 0) {
      node.left = this.removeNode(node.left, key, state);
    } else if (cmp > 0) {
      node.right = this.removeNode(node.right, key, state);
    } else {
      state.removed = true;
      if (node.left === null) return node.right;
      if (node.right === null) return node.left;

      let minRight = node.right;
      while (minRight.left !== null) minRight = minRight.left;
      node.key = minRight.key;
      node.value = minRight.value;
      node.right = this.removeNode(node.right, minRight.key, { removed: false });
    }
    this.updateSize(node);
    return node;
  }

  private verify(node: BstNode<K, V> | null, min: K | undefined, max: K | undefined): number {
    if (node === null) return 0;
    if (min !== undefined && this.compare(node.key, min) <= 0) {
      throw new Error('BST invariant dilanggar (<= min)');
    }
    if (max !== undefined && this.compare(node.key, max) >= 0) {
      throw new Error('BST invariant dilanggar (>= max)');
    }
    const left = this.verify(node.left, min, node.key);
    const right = this.verify(node.right, node.key, max);
    const expected = 1 + left + right;
    if (node.size !== expected) {
      throw new Error(`SubtreeSize invariant gagal: ${node.size} != ${expected}`);
    }
    return expected;
  }
}
