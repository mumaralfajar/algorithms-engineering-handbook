class AutocompleteNode {
  public edge: string;
  public readonly children = new Map<string, AutocompleteNode>();
  public weight = 0;

  public constructor(edge: string) {
    this.edge = edge;
  }
}

export interface AutocompleteSuggestion {
  readonly term: string;
  readonly weight: number;
}

/**
 * Compressed Radix Tree untuk prefix autocomplete instan dengan bobot frekuensi term.
 */
export class RadixAutocomplete {
  private readonly root = new AutocompleteNode('');
  private termCount = 0;

  public get length(): number {
    return this.termCount;
  }

  public incrementTerm(term: string, delta = 1): void {
    if (term.length === 0 || delta <= 0) return;
    let curr = this.root;
    let offset = 0;

    while (offset < term.length) {
      const first = term[offset]!;
      const child = curr.children.get(first);
      if (child === undefined) {
        const leaf = new AutocompleteNode(term.slice(offset));
        leaf.weight = delta;
        curr.children.set(first, leaf);
        this.termCount += 1;
        return;
      }

      const common = this.commonPrefixLength(term, offset, child.edge);
      if (common < child.edge.length) {
        const splitNode = new AutocompleteNode(child.edge.slice(0, common));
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

    if (curr.weight === 0) {
      this.termCount += 1;
    }
    curr.weight += delta;
  }

  public decrementTerm(term: string, delta = 1): boolean {
    if (term.length === 0 || delta <= 0) return false;
    return this.decrementNode(this.root, term, 0, delta);
  }

  public suggest(prefix: string, limit = 10): AutocompleteSuggestion[] {
    if (limit <= 0) return [];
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

    const matches: AutocompleteSuggestion[] = [];
    this.collect(curr, built, matches);
    matches.sort((a, b) => (b.weight !== a.weight ? b.weight - a.weight : a.term.localeCompare(b.term)));
    return matches.slice(0, limit);
  }

  public assertInvariants(): void {
    const counted = this.verify(this.root, true);
    if (counted !== this.termCount) {
      throw new Error(`RadixAutocomplete count mismatch: ${counted} != ${this.termCount}`);
    }
  }

  private decrementNode(
    node: AutocompleteNode,
    term: string,
    offset: number,
    delta: number
  ): boolean {
    if (offset === term.length) {
      if (node.weight === 0) return false;
      node.weight = Math.max(0, node.weight - delta);
      if (node.weight === 0) {
        this.termCount -= 1;
      }
      return true;
    }
    const first = term[offset]!;
    const child = node.children.get(first);
    if (child === undefined) return false;
    const common = this.commonPrefixLength(term, offset, child.edge);
    if (common < child.edge.length) return false;
    if (!this.decrementNode(child, term, offset + common, delta)) return false;

    if (child.weight === 0 && child.children.size === 0) {
      node.children.delete(first);
    } else if (child.weight === 0 && child.children.size === 1) {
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

  private collect(node: AutocompleteNode, cur: string, out: AutocompleteSuggestion[]): void {
    if (node.weight > 0) {
      out.push({ term: cur, weight: node.weight });
    }
    for (const child of node.children.values()) {
      this.collect(child, cur + child.edge, out);
    }
  }

  private verify(node: AutocompleteNode, isRoot: boolean): number {
    if (!isRoot) {
      if (node.edge.length === 0) throw new Error('Edge non-root kosong');
      if (node.weight === 0 && node.children.size <= 1) {
        throw new Error('Node non-terminal RadixAutocomplete harus punya >= 2 anak');
      }
    }
    let sum = node.weight > 0 ? 1 : 0;
    for (const [ch, child] of node.children) {
      if (child.edge[0] !== ch) throw new Error('Kunci map tidak cocok dengan edge');
      sum += this.verify(child, false);
    }
    return sum;
  }
}
