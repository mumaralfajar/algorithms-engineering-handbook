export interface DirectedEdge {
  readonly u: number;
  readonly v: number;
  readonly weight: number;
}

export interface FloydWarshallResult {
  readonly n: number;
  readonly distances: Float64Array;
  readonly next: Int32Array;
  readonly hasNegativeCycle: boolean;
  reconstructPath(u: number, v: number): number[];
}

export interface JohnsonResult {
  readonly n: number;
  readonly distances: Float64Array;
  readonly hasNegativeCycle: boolean;
}

export function floydWarshall(
  n: number,
  edges: readonly DirectedEdge[]
): FloydWarshallResult {
  const distances = new Float64Array(n * n);
  const next = new Int32Array(n * n).fill(-1);

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      distances[i * n + j] = i === j ? 0 : Number.POSITIVE_INFINITY;
      if (i === j) next[i * n + j] = i;
    }
  }

  for (const e of edges) {
    const idx = e.u * n + e.v;
    if (e.weight < distances[idx]!) {
      distances[idx] = e.weight;
      next[idx] = e.v;
    }
  }

  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) {
      const dik = distances[i * n + k]!;
      if (!Number.isFinite(dik)) continue;
      for (let j = 0; j < n; j++) {
        const dkj = distances[k * n + j]!;
        if (!Number.isFinite(dkj)) continue;
        const cand = dik + dkj;
        if (cand < distances[i * n + j]!) {
          distances[i * n + j] = cand;
          next[i * n + j] = next[i * n + k]!;
        }
      }
    }
  }

  let hasNegativeCycle = false;
  for (let i = 0; i < n; i++) {
    if (distances[i * n + i]! < 0) {
      hasNegativeCycle = true;
      break;
    }
  }

  return {
    n,
    distances,
    next,
    hasNegativeCycle,
    reconstructPath(u: number, v: number): number[] {
      if (hasNegativeCycle) {
        throw new Error('Tidak dapat merekonstruksi jalur saat terdapat siklus negatif.');
      }
      if (next[u * n + v] === -1) return [];
      const path: number[] = [u];
      let cur = u;
      while (cur !== v) {
        cur = next[cur * n + v]!;
        if (cur === -1) return [];
        path.push(cur);
      }
      return path;
    },
  };
}

class DijkstraMinHeap {
  private readonly items: { node: number; dist: number }[] = [];

  public get size(): number {
    return this.items.length;
  }

  public clear(): void {
    this.items.length = 0;
  }

  public push(item: { node: number; dist: number }): void {
    this.items.push(item);
    let idx = this.items.length - 1;
    while (idx > 0) {
      const p = (idx - 1) >> 1;
      if (this.items[p]!.dist <= this.items[idx]!.dist) break;
      [this.items[p], this.items[idx]] = [this.items[idx]!, this.items[p]!];
      idx = p;
    }
  }

  public pop(): { node: number; dist: number } {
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
        if (l < n && this.items[l]!.dist < this.items[smallest]!.dist) smallest = l;
        if (r < n && this.items[r]!.dist < this.items[smallest]!.dist) smallest = r;
        if (smallest === idx) break;
        [this.items[idx], this.items[smallest]] = [this.items[smallest]!, this.items[idx]!];
        idx = smallest;
      }
    }
    return top;
  }
}

export function johnsonAllPairs(
  n: number,
  edges: readonly DirectedEdge[]
): JohnsonResult {
  const h = new Float64Array(n + 1).fill(Number.POSITIVE_INFINITY);
  h[n] = 0;

  const bfEdges: DirectedEdge[] = [...edges];
  for (let v = 0; v < n; v++) {
    bfEdges.push({ u: n, v, weight: 0 });
  }

  for (let iter = 0; iter < n; iter++) {
    let changed = false;
    for (const e of bfEdges) {
      if (Number.isFinite(h[e.u]!) && h[e.u]! + e.weight < h[e.v]!) {
        h[e.v] = h[e.u]! + e.weight;
        changed = true;
      }
    }
    if (!changed) break;
  }

  for (const e of bfEdges) {
    if (Number.isFinite(h[e.u]!) && h[e.u]! + e.weight < h[e.v]!) {
      return { n, distances: new Float64Array(0), hasNegativeCycle: true };
    }
  }

  const adj: { to: number; weight: number }[][] = Array.from({ length: n }, () => []);
  for (const e of edges) {
    const reweighted = e.weight + h[e.u]! - h[e.v]!;
    adj[e.u]!.push({ to: e.v, weight: reweighted });
  }

  const distMatrix = new Float64Array(n * n);
  const d = new Float64Array(n);
  const heap = new DijkstraMinHeap();

  for (let src = 0; src < n; src++) {
    d.fill(Number.POSITIVE_INFINITY);
    d[src] = 0;
    heap.clear();
    heap.push({ node: src, dist: 0 });

    while (heap.size > 0) {
      const top = heap.pop();
      if (top.dist > d[top.node]!) continue;
      for (const e of adj[top.node]!) {
        const cand = top.dist + e.weight;
        if (cand < d[e.to]!) {
          d[e.to] = cand;
          heap.push({ node: e.to, dist: cand });
        }
      }
    }

    for (let dst = 0; dst < n; dst++) {
      distMatrix[src * n + dst] = Number.isFinite(d[dst]!)
        ? d[dst]! - h[src]! + h[dst]!
        : Number.POSITIVE_INFINITY;
    }
  }

  return { n, distances: distMatrix, hasNegativeCycle: false };
}
