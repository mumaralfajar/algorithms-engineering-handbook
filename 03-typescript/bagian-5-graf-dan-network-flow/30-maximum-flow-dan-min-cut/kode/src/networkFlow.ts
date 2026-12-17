interface ResidualEdge {
  readonly to: number;
  readonly rev: number;
  cap: number;
  readonly originalCap: number;
}

export interface MinCutResult {
  readonly sourceSide: Set<number>;
  readonly cutCapacity: number;
}

export class EdmondsKarpSolver {
  private readonly graph: ResidualEdge[][];

  public constructor(vertexCount: number) {
    this.graph = Array.from({ length: vertexCount }, () => []);
  }

  public addEdge(u: number, v: number, capacity: number): void {
    const fwd: ResidualEdge = {
      to: v,
      rev: this.graph[v]!.length,
      cap: capacity,
      originalCap: capacity,
    };
    const rev: ResidualEdge = {
      to: u,
      rev: this.graph[u]!.length,
      cap: 0,
      originalCap: 0,
    };
    this.graph[u]!.push(fwd);
    this.graph[v]!.push(rev);
  }

  public maxFlow(source: number, sink: number): number {
    if (source === sink) return 0;
    const n = this.graph.length;
    const parentNode = new Int32Array(n);
    const parentEdge = new Int32Array(n);
    const queue = new Int32Array(n);
    let totalFlow = 0;

    while (true) {
      parentNode.fill(-1);
      let head = 0;
      let tail = 0;
      parentNode[source] = source;
      queue[tail++] = source;

      while (head < tail && parentNode[sink] === -1) {
        const u = queue[head++]!;
        const list = this.graph[u]!;
        for (let i = 0; i < list.length; i++) {
          const e = list[i]!;
          if (parentNode[e.to] === -1 && e.cap > 0) {
            parentNode[e.to] = u;
            parentEdge[e.to] = i;
            queue[tail++] = e.to;
          }
        }
      }

      if (parentNode[sink] === -1) break;

      let push = Number.POSITIVE_INFINITY;
      for (let v = sink; v !== source; v = parentNode[v]!) {
        const e = this.graph[parentNode[v]!]![parentEdge[v]!]!;
        if (e.cap < push) push = e.cap;
      }

      for (let v = sink; v !== source; v = parentNode[v]!) {
        const u = parentNode[v]!;
        const e = this.graph[u]![parentEdge[v]!]!;
        e.cap -= push;
        this.graph[v]![e.rev]!.cap += push;
      }

      totalFlow += push;
    }

    return totalFlow;
  }
}

export class DinicSolver {
  private readonly graph: ResidualEdge[][];
  private readonly level: Int32Array;
  private readonly ptr: Int32Array;
  private readonly queue: Int32Array;

  public constructor(vertexCount: number) {
    this.graph = Array.from({ length: vertexCount }, () => []);
    this.level = new Int32Array(vertexCount);
    this.ptr = new Int32Array(vertexCount);
    this.queue = new Int32Array(vertexCount);
  }

  public addEdge(u: number, v: number, capacity: number): void {
    const fwd: ResidualEdge = {
      to: v,
      rev: this.graph[v]!.length,
      cap: capacity,
      originalCap: capacity,
    };
    const rev: ResidualEdge = {
      to: u,
      rev: this.graph[u]!.length,
      cap: 0,
      originalCap: 0,
    };
    this.graph[u]!.push(fwd);
    this.graph[v]!.push(rev);
  }

  public maxFlow(source: number, sink: number): number {
    if (source === sink) return 0;
    let totalFlow = 0;

    while (this.buildLevelGraph(source, sink)) {
      this.ptr.fill(0);
      while (true) {
        const pushed = this.dfsBlocking(source, sink, Number.POSITIVE_INFINITY);
        if (pushed === 0) break;
        totalFlow += pushed;
      }
    }
    return totalFlow;
  }

  public extractMinCut(source: number): MinCutResult {
    const sourceSide = new Set<number>([source]);
    const q = [source];
    let head = 0;

    while (head < q.length) {
      const u = q[head++]!;
      for (const e of this.graph[u]!) {
        if (e.cap > 0 && !sourceSide.has(e.to)) {
          sourceSide.add(e.to);
          q.push(e.to);
        }
      }
    }

    let cutCapacity = 0;
    for (const u of sourceSide) {
      for (const e of this.graph[u]!) {
        if (e.originalCap > 0 && !sourceSide.has(e.to)) {
          cutCapacity += e.originalCap;
        }
      }
    }

    return { sourceSide, cutCapacity };
  }

  private buildLevelGraph(source: number, sink: number): boolean {
    this.level.fill(-1);
    this.level[source] = 0;
    let head = 0;
    let tail = 0;
    this.queue[tail++] = source;

    while (head < tail) {
      const u = this.queue[head++]!;
      for (const e of this.graph[u]!) {
        if (e.cap > 0 && this.level[e.to] === -1) {
          this.level[e.to] = this.level[u]! + 1;
          this.queue[tail++] = e.to;
        }
      }
    }
    return this.level[sink] !== -1;
  }

  private dfsBlocking(u: number, sink: number, pushed: number): number {
    if (pushed === 0 || u === sink) return pushed;
    const list = this.graph[u]!;
    for (; this.ptr[u]! < list.length; this.ptr[u] = this.ptr[u]! + 1) {
      const e = list[this.ptr[u]!]!;
      if (this.level[e.to] !== this.level[u]! + 1 || e.cap === 0) continue;

      const tr = this.dfsBlocking(e.to, sink, Math.min(pushed, e.cap));
      if (tr === 0) continue;

      e.cap -= tr;
      this.graph[e.to]![e.rev]!.cap += tr;
      return tr;
    }
    return 0;
  }
}

export function maxBipartiteMatching(
  leftCount: number,
  rightCount: number,
  edges: readonly [number, number][]
): number {
  if (leftCount === 0 || rightCount === 0 || edges.length === 0) return 0;
  const source = 0;
  const sink = leftCount + rightCount + 1;
  const dinic = new DinicSolver(sink + 1);

  for (let l = 0; l < leftCount; l++) dinic.addEdge(source, 1 + l, 1);
  for (let r = 0; r < rightCount; r++) dinic.addEdge(1 + leftCount + r, sink, 1);
  for (const [l, r] of edges) dinic.addEdge(1 + l, 1 + leftCount + r, 1);

  return dinic.maxFlow(source, sink);
}
