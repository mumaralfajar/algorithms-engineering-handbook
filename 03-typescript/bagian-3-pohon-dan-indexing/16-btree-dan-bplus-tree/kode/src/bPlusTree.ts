interface LeafNode<K, V> {
  readonly isLeaf: true;
  keys: K[];
  values: V[];
  next: LeafNode<K, V> | null;
}

interface InternalNode<K, V> {
  readonly isLeaf: false;
  keys: K[];
  children: Array<BNode<K, V>>;
}

type BNode<K, V> = LeafNode<K, V> | InternalNode<K, V>;

export class BPlusTree<K, V> {
  private readonly maxKeys: number;
  private readonly minKeys: number;
  private root: BNode<K, V> = { isLeaf: true, keys: [], values: [], next: null };
  private count = 0;
  private readonly compare: (a: K, b: K) => number;

  public constructor(compare: (a: K, b: K) => number, minDegree = 3) {
    if (!Number.isInteger(minDegree) || minDegree < 2) {
      throw new RangeError('minDegree harus bilangan bulat >= 2');
    }
    this.compare = compare;
    this.maxKeys = 2 * minDegree - 1;
    this.minKeys = minDegree - 1;
  }

  public get length(): number {
    return this.count;
  }

  public get height(): number {
    if (this.count === 0) return 0;
    let h = 1;
    let curr = this.root;
    while (!curr.isLeaf) {
      h += 1;
      curr = curr.children[0]!;
    }
    return h;
  }

  public get(key: K): V | undefined {
    const leaf = this.findLeaf(key);
    const idx = this.lowerBound(leaf.keys, key);
    if (idx < leaf.keys.length && this.compare(leaf.keys[idx]!, key) === 0) {
      return leaf.values[idx];
    }
    return undefined;
  }

  public put(key: K, value: V): void {
    const split = this.insertNode(this.root, key, value);
    if (split !== null) {
      this.root = {
        isLeaf: false,
        keys: [split.promotedKey],
        children: [this.root, split.rightNode],
      };
    }
  }

  public remove(key: K): boolean {
    const removed = this.removeNode(this.root, key);
    if (!this.root.isLeaf && this.root.keys.length === 0) {
      this.root = this.root.children[0]!;
    }
    return removed;
  }

  public rangeScan(minKey: K, maxKey: K): Array<{ key: K; value: V }> {
    const result: Array<{ key: K; value: V }> = [];
    if (this.compare(minKey, maxKey) > 0 || this.count === 0) return result;
    let leaf: LeafNode<K, V> | null = this.findLeaf(minKey);
    let idx = this.lowerBound(leaf.keys, minKey);
    while (leaf !== null) {
      for (; idx < leaf.keys.length; idx++) {
        const k = leaf.keys[idx]!;
        if (this.compare(k, maxKey) > 0) return result;
        result.push({ key: k, value: leaf.values[idx]! });
      }
      leaf = leaf.next;
      idx = 0;
    }
    return result;
  }

  public assertInvariants(): void {
    const state = { expectedDepth: -1 };
    const leaves: Array<LeafNode<K, V>> = [];
    this.verify(this.root, true, 0, state, leaves);
    let seen = 0;
    for (let i = 0; i < leaves.length; i++) {
      seen += leaves[i]!.keys.length;
      if (i + 1 < leaves.length && leaves[i]!.next !== leaves[i + 1]) {
        throw new Error('Leaf linked chain terputus');
      }
    }
    if (seen !== this.count) {
      throw new Error(`Count mismatch: ${seen} != ${this.count}`);
    }
  }

  private findLeaf(key: K): LeafNode<K, V> {
    let curr = this.root;
    while (!curr.isLeaf) {
      const idx = this.upperBound(curr.keys, key);
      curr = curr.children[idx]!;
    }
    return curr;
  }

  private insertNode(
    node: BNode<K, V>,
    key: K,
    value: V
  ): { promotedKey: K; rightNode: BNode<K, V> } | null {
    if (node.isLeaf) {
      const idx = this.lowerBound(node.keys, key);
      if (idx < node.keys.length && this.compare(node.keys[idx]!, key) === 0) {
        node.values[idx] = value;
        return null;
      }
      node.keys.splice(idx, 0, key);
      node.values.splice(idx, 0, value);
      this.count += 1;
      if (node.keys.length <= this.maxKeys) return null;

      const mid = Math.floor(node.keys.length / 2);
      const rightLeaf: LeafNode<K, V> = {
        isLeaf: true,
        keys: node.keys.splice(mid),
        values: node.values.splice(mid),
        next: node.next,
      };
      node.next = rightLeaf;
      return { promotedKey: rightLeaf.keys[0]!, rightNode: rightLeaf };
    }

    const childIdx = this.upperBound(node.keys, key);
    const childSplit = this.insertNode(node.children[childIdx]!, key, value);
    if (childSplit === null) return null;

    node.keys.splice(childIdx, 0, childSplit.promotedKey);
    node.children.splice(childIdx + 1, 0, childSplit.rightNode);
    if (node.keys.length <= this.maxKeys) return null;

    const midIdx = Math.floor(node.keys.length / 2);
    const promoted = node.keys[midIdx]!;
    const rightKeys = node.keys.splice(midIdx + 1);
    node.keys.pop(); // hapus promoted dari node kiri
    const rightChildren = node.children.splice(midIdx + 1);
    const rightInternal: InternalNode<K, V> = {
      isLeaf: false,
      keys: rightKeys,
      children: rightChildren,
    };
    return { promotedKey: promoted, rightNode: rightInternal };
  }

  private removeNode(node: BNode<K, V>, key: K): boolean {
    if (node.isLeaf) {
      const idx = this.lowerBound(node.keys, key);
      if (idx >= node.keys.length || this.compare(node.keys[idx]!, key) !== 0) return false;
      node.keys.splice(idx, 1);
      node.values.splice(idx, 1);
      this.count -= 1;
      return true;
    }

    const childIdx = this.upperBound(node.keys, key);
    if (!this.removeNode(node.children[childIdx]!, key)) return false;
    if (node.children[childIdx]!.keys.length < this.minKeys) {
      this.rebalanceChild(node, childIdx);
    }
    return true;
  }

  private rebalanceChild(parent: InternalNode<K, V>, childIdx: number): void {
    if (childIdx > 0 && parent.children[childIdx - 1]!.keys.length > this.minKeys) {
      this.borrowFromLeft(parent, childIdx);
    } else if (
      childIdx + 1 < parent.children.length &&
      parent.children[childIdx + 1]!.keys.length > this.minKeys
    ) {
      this.borrowFromRight(parent, childIdx);
    } else if (childIdx > 0) {
      this.mergeChildren(parent, childIdx - 1);
    } else {
      this.mergeChildren(parent, childIdx);
    }
  }

  private borrowFromLeft(parent: InternalNode<K, V>, childIdx: number): void {
    const child = parent.children[childIdx]!;
    const left = parent.children[childIdx - 1]!;
    if (child.isLeaf && left.isLeaf) {
      child.keys.unshift(left.keys.pop()!);
      child.values.unshift(left.values.pop()!);
      parent.keys[childIdx - 1] = child.keys[0]!;
    } else if (!child.isLeaf && !left.isLeaf) {
      child.keys.unshift(parent.keys[childIdx - 1]!);
      child.children.unshift(left.children.pop()!);
      parent.keys[childIdx - 1] = left.keys.pop()!;
    }
  }

  private borrowFromRight(parent: InternalNode<K, V>, childIdx: number): void {
    const child = parent.children[childIdx]!;
    const right = parent.children[childIdx + 1]!;
    if (child.isLeaf && right.isLeaf) {
      child.keys.push(right.keys.shift()!);
      child.values.push(right.values.shift()!);
      parent.keys[childIdx] = right.keys[0]!;
    } else if (!child.isLeaf && !right.isLeaf) {
      child.keys.push(parent.keys[childIdx]!);
      child.children.push(right.children.shift()!);
      parent.keys[childIdx] = right.keys.shift()!;
    }
  }

  private mergeChildren(parent: InternalNode<K, V>, leftIdx: number): void {
    const left = parent.children[leftIdx]!;
    const right = parent.children[leftIdx + 1]!;
    if (left.isLeaf && right.isLeaf) {
      left.keys.push(...right.keys);
      left.values.push(...right.values);
      left.next = right.next;
    } else if (!left.isLeaf && !right.isLeaf) {
      left.keys.push(parent.keys[leftIdx]!, ...right.keys);
      left.children.push(...right.children);
    }
    parent.keys.splice(leftIdx, 1);
    parent.children.splice(leftIdx + 1, 1);
  }

  private lowerBound(keys: readonly K[], key: K): number {
    let lo = 0;
    let hi = keys.length;
    while (lo < hi) {
      const mid = lo + ((hi - lo) >>> 1);
      if (this.compare(keys[mid]!, key) < 0) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }

  private upperBound(keys: readonly K[], key: K): number {
    let lo = 0;
    let hi = keys.length;
    while (lo < hi) {
      const mid = lo + ((hi - lo) >>> 1);
      if (this.compare(keys[mid]!, key) <= 0) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }

  private verify(
    node: BNode<K, V>,
    isRoot: boolean,
    depth: number,
    state: { expectedDepth: number },
    leaves: Array<LeafNode<K, V>>
  ): { min: K; max: K } | null {
    if (!isRoot && node.keys.length < this.minKeys) {
      throw new Error('Underflow BPlusTree');
    }
    if (node.keys.length > this.maxKeys) {
      throw new Error('Overflow BPlusTree');
    }
    if (node.isLeaf) {
      if (state.expectedDepth === -1) state.expectedDepth = depth;
      else if (depth !== state.expectedDepth) throw new Error('Kedalaman leaf tidak seragam');
      leaves.push(node);
      return node.keys.length === 0
        ? null
        : { min: node.keys[0]!, max: node.keys[node.keys.length - 1]! };
    }

    let min: K | undefined;
    let max: K | undefined;
    for (let i = 0; i < node.children.length; i++) {
      const b = this.verify(node.children[i]!, false, depth + 1, state, leaves);
      if (b === null) throw new Error('Child kosong');
      if (min === undefined) min = b.min;
      max = b.max;
      if (i > 0 && this.compare(node.keys[i - 1]!, b.min) > 0) {
        throw new Error('Separator > min(right)');
      }
      if (i < node.keys.length && this.compare(b.max, node.keys[i]!) >= 0) {
        throw new Error('max(left) >= separator');
      }
    }
    return { min: min!, max: max! };
  }
}
