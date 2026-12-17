class RadixNode<V> {
  public edge: string;
  public readonly children = new Map<string, RadixNode<V>>();
  public terminal = false;
  public value: V | undefined = undefined;

  public constructor(edge: string) {
    this.edge = edge;
  }
}

export class RadixTree<V> {
  private readonly root = new RadixNode<V>('');
  private count = 0;

  public get length(): number {
    return this.count;
  }

  public put(key: string, value: V): void {
    let curr = this.root;
    let offset = 0;

    while (offset < key.length) {
      const first = key[offset]!;
      const child = curr.children.get(first);
      if (child === undefined) {
        const leaf = new RadixNode<V>(key.slice(offset));
        leaf.terminal = true;
        leaf.value = value;
        curr.children.set(first, leaf);
        this.count += 1;
        return;
      }

      const common = this.commonPrefixLength(key, offset, child.edge);
      if (common < child.edge.length) {
        const splitNode = new RadixNode<V>(child.edge.slice(0, common));
        child.edge = child.edge.slice(common);
        splitNode.children.set(child.edge[0]!, child);
        curr.children.set(first, splitNode);
        curr = splitNode;
        offset += common;
      } else {
        curr = child;
        offset += common;
      }
    }

    if (!curr.terminal) {
      curr.terminal = true;
      this.count += 1;
    }
    curr.value = value;
  }

  public get(key: string): V | undefined {
    let curr = this.root;
    let offset = 0;
    while (offset < key.length) {
      const child = curr.children.get(key[offset]!);
      if (child === undefined) return undefined;
      const common = this.commonPrefixLength(key, offset, child.edge);
      if (common < child.edge.length) return undefined;
      curr = child;
      offset += common;
    }
    return curr.terminal ? curr.value : undefined;
  }

  public remove(key: string): boolean {
    const state = { removed: false };
    this.removeNode(this.root, key, 0, state);
    return state.removed;
  }

  public startsWith(prefix: string): Array<{ key: string; value: V }> {
    let curr = this.root;
    let offset = 0;
    let built = '';

    while (offset < prefix.length) {
      const child = curr.children.get(prefix[offset]!);
      if (child === undefined) return [];
      const common = this.commonPrefixLength(prefix, offset, child.edge);
      built += child.edge;
      if (common < child.edge.length) {
        if (offset + common === prefix.length) {
          curr = child;
          break;
        }
        return [];
      }
      curr = child;
      offset += common;
    }

    const out: Array<{ key: string; value: V }> = [];
    this.collect(curr, built, out);
    return out;
  }

  public assertInvariants(): void {
    const counted = this.verify(this.root, true);
    if (counted !== this.count) {
      throw new Error(`Count mismatch: ${counted} != ${this.count}`);
    }
  }

  private removeNode(
    node: RadixNode<V>,
    key: string,
    offset: number,
    state: { removed: boolean }
  ): boolean {
    if (offset === key.length) {
      if (!node.terminal) return false;
      node.terminal = false;
      node.value = undefined;
      state.removed = true;
      this.count -= 1;
      return true;
    }
    const first = key[offset]!;
    const child = node.children.get(first);
    if (child === undefined) return false;
    const common = this.commonPrefixLength(key, offset, child.edge);
    if (common < child.edge.length) return false;
    if (!this.removeNode(child, key, offset + common, state)) return false;

    if (!child.terminal && child.children.size === 0) {
      node.children.delete(first);
    } else if (!child.terminal && child.children.size === 1) {
      const onlyChild = child.children.values().next().value!;
      onlyChild.edge = child.edge + onlyChild.edge;
      node.children.set(first, onlyChild);
    }
    return true;
  }

  private commonPrefixLength(key: string, offset: number, edge: string): number {
    const max = Math.min(key.length - offset, edge.length);
    let i = 0;
    while (i < max && key[offset + i] === edge[i]) i += 1;
    return i;
  }

  private collect(node: RadixNode<V>, cur: string, out: Array<{ key: string; value: V }>): void {
    if (node.terminal) out.push({ key: cur, value: node.value as V });
    const keys = Array.from(node.children.keys()).sort();
    for (const ch of keys) {
      const child = node.children.get(ch)!;
      this.collect(child, cur + child.edge, out);
    }
  }

  private verify(node: RadixNode<V>, isRoot: boolean): number {
    if (!isRoot) {
      if (node.edge.length === 0) throw new Error('Edge non-root kosong');
      if (!node.terminal && node.children.size <= 1) {
        throw new Error('Node non-terminal harus punya >= 2 anak');
      }
    }
    let sum = node.terminal ? 1 : 0;
    for (const [ch, child] of node.children) {
      if (child.edge[0] !== ch) throw new Error('Kunci map tidak cocok dengan edge');
      sum += this.verify(child, false);
    }
    return sum;
  }
}
