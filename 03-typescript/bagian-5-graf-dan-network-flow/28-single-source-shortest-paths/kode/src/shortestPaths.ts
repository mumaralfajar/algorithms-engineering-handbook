export interface DirectedWeightedEdge {
  readonly u: number;
  readonly v: number;
  readonly weight: number;
}

export interface BellmanFordResult {
  readonly distances: Float64Array;
  readonly hasNegativeCycle: boolean;
}

export interface AStarResult {
  readonly distance: number;
  readonly expandedNodes: number;
  readonly path: [number, number][];
}

class MinHeap<T> {
  private readonly items: T[] = [];
  private readonly compare: (a: T, b: T) => number;

  public constructor(compare: (a: T, b: T) => number) {
    this.compare = compare;
  }

  public get size(): number {
    return this.items.length;
  }

  public push(item: T): void {
    this.items.push(item);
    let idx = this.items.length - 1;
    while (idx > 0) {
      const p = (idx - 1) >> 1;
      if (this.compare(this.items[p]!, this.items[idx]!) <= 0) break;
      [this.items[p], this.items[idx]] = [this.items[idx]!, this.items[p]!];
      idx = p;
    }
  }

  public pop(): T {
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
        if (l < n && this.compare(this.items[l]!, this.items[smallest]!) < 0) smallest = l;
        if (r < n && this.compare(this.items[r]!, this.items[smallest]!) < 0) smallest = r;
        if (smallest === idx) break;
        [this.items[idx], this.items[smallest]] = [this.items[smallest]!, this.items[idx]!];
        idx = smallest;
      }
    }
    return top;
  }
}

export function dijkstra(
  n: number,
  edges: readonly DirectedWeightedEdge[],
  source: number
): Float64Array {
  if (n <= 0 || source < 0 || source >= n) {
    throw new RangeError('Parameter n atau source tidak valid.');
  }

  const adj: { to: number; weight: number }[][] = Array.from({ length: n }, () => []);
  for (const e of edges) {
    if (e.weight < 0) {
      throw new RangeError(`Dijkstra melarang bobot negatif: ${e.weight}`);
    }
    adj[e.u]!.push({ to: e.v, weight: e.weight });
  }

  const dist = new Float64Array(n).fill(Number.POSITIVE_INFINITY);
  dist[source] = 0;
  const heap = new MinHeap<{ node: number; dist: number }>((a, b) => a.dist - b.dist);
  heap.push({ node: source, dist: 0 });

  while (heap.size > 0) {
    const top = heap.pop();
    if (top.dist > dist[top.node]!) continue;
    for (const e of adj[top.node]!) {
      const cand = top.dist + e.weight;
      if (cand < dist[e.to]!) {
        dist[e.to] = cand;
        heap.push({ node: e.to, dist: cand });
      }
    }
  }
  return dist;
}

export function bellmanFord(
  n: number,
  edges: readonly DirectedWeightedEdge[],
  source: number
): BellmanFordResult {
  if (n <= 0 || source < 0 || source >= n) {
    throw new RangeError('Parameter n atau source tidak valid.');
  }

  const dist = new Float64Array(n).fill(Number.POSITIVE_INFINITY);
  dist[source] = 0;

  for (let iter = 0; iter < n - 1; iter++) {
    let changed = false;
    for (const e of edges) {
      if (Number.isFinite(dist[e.u]!) && dist[e.u]! + e.weight < dist[e.v]!) {
        dist[e.v] = dist[e.u]! + e.weight;
        changed = true;
      }
    }
    if (!changed) break;
  }

  let hasNegativeCycle = false;
  for (const e of edges) {
    if (Number.isFinite(dist[e.u]!) && dist[e.u]! + e.weight < dist[e.v]!) {
      hasNegativeCycle = true;
      break;
    }
  }

  return { distances: dist, hasNegativeCycle };
}

export function aStarGrid(
  blocked: readonly (readonly boolean[])[],
  start: [number, number],
  goal: [number, number]
): AStarResult {
  const rows = blocked.length;
  const cols = blocked[0]?.length ?? 0;
  if (rows === 0 || cols === 0 || blocked[start[0]]![start[1]] || blocked[goal[0]]![goal[1]]) {
    return { distance: -1, expandedNodes: 0, path: [] };
  }

  const total = rows * cols;
  const gScore = new Int32Array(total).fill(0x3fff_ffff);
  const parent = new Int32Array(total).fill(-1);
  const closed = new Uint8Array(total);

  const startId = start[0] * cols + start[1];
  const goalId = goal[0] * cols + goal[1];
  gScore[startId] = 0;

  const manhattan = (r: number, c: number): number =>
    Math.abs(r - goal[0]) + Math.abs(c - goal[1]);

  const heap = new MinHeap<{ id: number; f: number; h: number }>((a, b) =>
    a.f !== b.f ? a.f - b.f : a.h - b.h
  );
  const h0 = manhattan(start[0], start[1]);
  heap.push({ id: startId, f: h0, h: h0 });

  let expandedNodes = 0;
  const dr = [-1, 1, 0, 0];
  const dc = [0, 0, -1, 1];

  while (heap.size > 0) {
    const top = heap.pop();
    const cur = top.id;
    if (closed[cur] === 1) continue;
    closed[cur] = 1;
    expandedNodes++;

    if (cur === goalId) {
      const path: [number, number][] = [];
      for (let p = goalId; p !== -1; p = parent[p]!) {
        path.push([Math.floor(p / cols), p % cols]);
      }
      path.reverse();
      return { distance: gScore[goalId]!, expandedNodes, path };
    }

    const r = Math.floor(cur / cols);
    const c = cur % cols;
    const nextG = gScore[cur]! + 1;

    for (let k = 0; k < 4; k++) {
      const nr = r + dr[k]!;
      const nc = c + dc[k]!;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || blocked[nr]![nc]) continue;
      const nid = nr * cols + nc;
      if (closed[nid] === 1 || nextG >= gScore[nid]!) continue;

      gScore[nid] = nextG;
      parent[nid] = cur;
      const h = manhattan(nr, nc);
      heap.push({ id: nid, f: nextG + h, h });
    }
  }

  return { distance: -1, expandedNodes, path: [] };
}
