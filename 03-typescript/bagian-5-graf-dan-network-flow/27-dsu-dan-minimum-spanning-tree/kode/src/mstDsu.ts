export interface WeightedEdge {
  readonly u: number;
  readonly v: number;
  readonly weight: number;
}

export interface MstResult {
  readonly totalWeight: number;
  readonly edges: WeightedEdge[];
  readonly connected: boolean;
}

/**
 * Disjoint Set Union berbasis Int32Array dengan Union by Rank & Path Compression O(alpha(n)).
 */
export class DisjointSetUnion {
  private readonly parent: Int32Array;
  private readonly rank: Int32Array;
  private _componentCount: number;

  public constructor(count: number) {
    if (!Number.isInteger(count) || count < 0) {
      throw new RangeError(`count tidak valid: ${count}`);
    }
    this.parent = new Int32Array(count);
    this.rank = new Int32Array(count);
    for (let i = 0; i < count; i++) {
      this.parent[i] = i;
    }
    this._componentCount = count;
  }

  public get componentCount(): number {
    return this._componentCount;
  }

  public find(x: number): number {
    if (x < 0 || x >= this.parent.length) {
      throw new RangeError(`x di luar batas: ${x}`);
    }
    let root = x;
    while (this.parent[root] !== root) {
      root = this.parent[root]!;
    }
    let cur = x;
    while (cur !== root) {
      const next = this.parent[cur]!;
      this.parent[cur] = root;
      cur = next;
    }
    return root;
  }

  public union(a: number, b: number): boolean {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra === rb) return false;

    const rankA = this.rank[ra]!;
    const rankB = this.rank[rb]!;
    if (rankA < rankB) {
      this.parent[ra] = rb;
    } else if (rankA > rankB) {
      this.parent[rb] = ra;
    } else {
      this.parent[rb] = ra;
      this.rank[ra] = rankA + 1;
    }
    this._componentCount--;
    return true;
  }

  public assertInvariants(): void {
    let roots = 0;
    for (let i = 0; i < this.parent.length; i++) {
      const p = this.parent[i]!;
      if (p < 0 || p >= this.parent.length) {
        throw new Error(`Parent indeks ${i} di luar batas.`);
      }
      if (p === i) {
        roots++;
      } else if (this.rank[p]! < this.rank[i]!) {
        throw new Error(`Rank parent lebih kecil dari anak pada ${i}.`);
      }
    }
    if (roots !== this._componentCount) {
      throw new Error(`Jumlah root (${roots}) != componentCount (${this._componentCount}).`);
    }
  }
}

export function kruskalMst(n: number, edges: readonly WeightedEdge[]): MstResult {
  if (n === 0) return { totalWeight: 0, edges: [], connected: true };

  const sorted = [...edges].sort((a, b) => a.weight - b.weight);
  const dsu = new DisjointSetUnion(n);
  const chosen: WeightedEdge[] = [];
  let totalWeight = 0;

  for (const e of sorted) {
    if (dsu.union(e.u, e.v)) {
      chosen.push(e);
      totalWeight += e.weight;
      if (chosen.length === n - 1) break;
    }
  }

  dsu.assertInvariants();
  return { totalWeight, edges: chosen, connected: dsu.componentCount === 1 };
}

class PrimMinHeap {
  private readonly items: { node: number; parent: number; weight: number }[] = [];

  public get size(): number {
    return this.items.length;
  }

  public push(item: { node: number; parent: number; weight: number }): void {
    this.items.push(item);
    let idx = this.items.length - 1;
    while (idx > 0) {
      const p = (idx - 1) >> 1;
      if (this.items[p]!.weight <= this.items[idx]!.weight) break;
      [this.items[p], this.items[idx]] = [this.items[idx]!, this.items[p]!];
      idx = p;
    }
  }

  public pop(): { node: number; parent: number; weight: number } {
    const top = this.items[0]!;
    const last = this.items.pop()!;
    if (this.items.length > 0) {
      this.items[0] = last;
      let idx = 0;
      const n = this.items.length;
      while (true) {
        const l = 2 * idx + 1;
        const r = l + 1;
        let smallest = idx;
        if (l < n && this.items[l]!.weight < this.items[smallest]!.weight) smallest = l;
        if (r < n && this.items[r]!.weight < this.items[smallest]!.weight) smallest = r;
        if (smallest === idx) break;
        [this.items[idx], this.items[smallest]] = [this.items[smallest]!, this.items[idx]!];
        idx = smallest;
      }
    }
    return top;
  }
}

export function primMst(n: number, edges: readonly WeightedEdge[]): MstResult {
  if (n === 0) return { totalWeight: 0, edges: [], connected: true };

  const adj: { to: number; weight: number }[][] = Array.from({ length: n }, () => []);
  for (const e of edges) {
    if (e.u === e.v) continue;
    adj[e.u]!.push({ to: e.v, weight: e.weight });
    adj[e.v]!.push({ to: e.u, weight: e.weight });
  }

  const inMst = new Uint8Array(n);
  const heap = new PrimMinHeap();
  inMst[0] = 1;
  let visited = 1;
  for (const e of adj[0]!) {
    heap.push({ node: e.to, parent: 0, weight: e.weight });
  }

  const chosen: WeightedEdge[] = [];
  let totalWeight = 0;

  while (heap.size > 0 && visited < n) {
    const top = heap.pop();
    if (inMst[top.node] === 1) continue;

    inMst[top.node] = 1;
    visited++;
    totalWeight += top.weight;
    chosen.push({ u: top.parent, v: top.node, weight: top.weight });

    for (const next of adj[top.node]!) {
      if (inMst[next.to] === 0) {
        heap.push({ node: next.to, parent: top.node, weight: next.weight });
      }
    }
  }

  return { totalWeight, edges: chosen, connected: visited === n };
}
