class TrieNode<V> {
  public readonly children = new Map<string, TrieNode<V>>();
  public terminal = false;
  public value: V | undefined = undefined;
}

export class StandardTrie<V> {
  private readonly root = new TrieNode<V>();
  private count = 0;

  public get length(): number {
    return this.count;
  }

  public put(key: string, value: V): void {
    let curr = this.root;
    for (let i = 0; i < key.length; i++) {
      const ch = key[i]!;
      let next = curr.children.get(ch);
      if (next === undefined) {
        next = new TrieNode<V>();
        curr.children.set(ch, next);
      }
      curr = next;
    }
    if (!curr.terminal) {
      curr.terminal = true;
      this.count += 1;
    }
    curr.value = value;
  }

  public get(key: string): V | undefined {
    let curr = this.root;
    for (let i = 0; i < key.length; i++) {
      const next = curr.children.get(key[i]!);
      if (next === undefined) return undefined;
      curr = next;
    }
    return curr.terminal ? curr.value : undefined;
  }

  public startsWith(prefix: string): Array<{ key: string; value: V }> {
    let curr = this.root;
    for (let i = 0; i < prefix.length; i++) {
      const next = curr.children.get(prefix[i]!);
      if (next === undefined) return [];
      curr = next;
    }
    const out: Array<{ key: string; value: V }> = [];
    this.collect(curr, prefix, out);
    return out;
  }

  private collect(node: TrieNode<V>, cur: string, out: Array<{ key: string; value: V }>): void {
    if (node.terminal) out.push({ key: cur, value: node.value as V });
    const keys = Array.from(node.children.keys()).sort();
    for (const ch of keys) {
      this.collect(node.children.get(ch)!, cur + ch, out);
    }
  }
}
