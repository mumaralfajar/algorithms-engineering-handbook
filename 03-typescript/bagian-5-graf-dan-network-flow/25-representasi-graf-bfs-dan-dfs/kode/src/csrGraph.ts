export type EdgeKind = 'tree' | 'back' | 'forward' | 'cross';

export interface ClassifiedEdge {
  readonly u: number;
  readonly v: number;
  readonly kind: EdgeKind;
}

export interface BfsResult {
  readonly distances: Int32Array;
  readonly parents: Int32Array;
  reconstructPath(target: number): number[];
}

export interface DfsClassificationResult {
  readonly discoveryTime: Int32Array;
  readonly finishTime: Int32Array;
  readonly edges: ClassifiedEdge[];
  readonly hasCycle: boolean;
}

/**
 * Representasi graf padat memori berbasis Compressed Sparse Row (CSR) di TypedArray.
 * neighbors(u) mengembalikan Int32Array subarray view tanpa menyalin memori.
 */
export class CsrGraph {
  public readonly vertexCount: number;
  private readonly offsets: Int32Array;
  private readonly targets: Int32Array;

  private constructor(vertexCount: number, offsets: Int32Array, targets: Int32Array) {
    this.vertexCount = vertexCount;
    this.offsets = offsets;
    this.targets = targets;
  }

  public get edgeCount(): number {
    return this.targets.length;
  }

  public static buildDirected(
    vertexCount: number,
    edges: readonly [number, number][]
  ): CsrGraph {
    if (!Number.isInteger(vertexCount) || vertexCount < 0) {
      throw new RangeError(`vertexCount tidak valid: ${vertexCount}`);
    }
    const offsets = new Int32Array(vertexCount + 1);
    for (const [u, v] of edges) {
      CsrGraph.validateVertex(u, vertexCount);
      CsrGraph.validateVertex(v, vertexCount);
      offsets[u + 1] = offsets[u + 1]! + 1;
    }
    for (let i = 1; i <= vertexCount; i++) {
      offsets[i] = offsets[i]! + offsets[i - 1]!;
    }

    const cursor = new Int32Array(offsets);
    const targets = new Int32Array(edges.length);
    for (const [u, v] of edges) {
      const pos = cursor[u]!;
      targets[pos] = v;
      cursor[u] = pos + 1;
    }
    return new CsrGraph(vertexCount, offsets, targets);
  }

  public static buildUndirected(
    vertexCount: number,
    edges: readonly [number, number][]
  ): CsrGraph {
    const directed: [number, number][] = [];
    for (const [u, v] of edges) {
      directed.push([u, v]);
      if (u !== v) {
        directed.push([v, u]);
      }
    }
    return CsrGraph.buildDirected(vertexCount, directed);
  }

  public neighbors(u: number): Int32Array {
    CsrGraph.validateVertex(u, this.vertexCount);
    return this.targets.subarray(this.offsets[u]!, this.offsets[u + 1]!);
  }

  public bfsShortestPath(source: number): BfsResult {
    CsrGraph.validateVertex(source, this.vertexCount);
    const distances = new Int32Array(this.vertexCount).fill(-1);
    const parents = new Int32Array(this.vertexCount).fill(-1);
    const queue = new Int32Array(this.vertexCount);

    let head = 0;
    let tail = 0;
    distances[source] = 0;
    queue[tail++] = source;

    while (head < tail) {
      const u = queue[head++]!;
      const nextDist = distances[u]! + 1;
      const start = this.offsets[u]!;
      const end = this.offsets[u + 1]!;
      for (let idx = start; idx < end; idx++) {
        const v = this.targets[idx]!;
        if (distances[v] === -1) {
          distances[v] = nextDist;
          parents[v] = u;
          queue[tail++] = v;
        }
      }
    }

    return {
      distances,
      parents,
      reconstructPath(target: number): number[] {
        CsrGraph.validateVertex(target, distances.length);
        if (distances[target]! < 0) return [];
        const path: number[] = [];
        for (let cur = target; cur !== -1; cur = parents[cur]!) {
          path.push(cur);
        }
        path.reverse();
        return path;
      },
    };
  }

  /**
   * DFS iteratif White-Gray-Black menggunakan stack eksplisit agar bebas dari
   * batas call stack V8 pada graf rantai yang sangat dalam.
   */
  public classifyDfsEdges(): DfsClassificationResult {
    const color = new Uint8Array(this.vertexCount); // 0=White, 1=Gray, 2=Black
    const discoveryTime = new Int32Array(this.vertexCount);
    const finishTime = new Int32Array(this.vertexCount);
    const edges: ClassifiedEdge[] = [];
    let time = 0;
    let hasCycle = false;

    const stackNode = new Int32Array(this.vertexCount);
    const stackEdgeIdx = new Int32Array(this.vertexCount);

    for (let root = 0; root < this.vertexCount; root++) {
      if (color[root] !== 0) continue;

      let sp = 0;
      color[root] = 1;
      discoveryTime[root] = ++time;
      stackNode[sp] = root;
      stackEdgeIdx[sp] = this.offsets[root]!;
      sp++;

      while (sp > 0) {
        const top = sp - 1;
        const u = stackNode[top]!;
        const idx = stackEdgeIdx[top]!;
        const end = this.offsets[u + 1]!;

        if (idx < end) {
          stackEdgeIdx[top] = idx + 1;
          const v = this.targets[idx]!;
          if (color[v] === 0) {
            edges.push({ u, v, kind: 'tree' });
            color[v] = 1;
            discoveryTime[v] = ++time;
            stackNode[sp] = v;
            stackEdgeIdx[sp] = this.offsets[v]!;
            sp++;
          } else if (color[v] === 1) {
            edges.push({ u, v, kind: 'back' });
            hasCycle = true;
          } else {
            const kind: EdgeKind =
              discoveryTime[u]! < discoveryTime[v]! ? 'forward' : 'cross';
            edges.push({ u, v, kind });
          }
        } else {
          color[u] = 2;
          finishTime[u] = ++time;
          sp--;
        }
      }
    }

    return { discoveryTime, finishTime, edges, hasCycle };
  }

  private static validateVertex(u: number, vertexCount: number): void {
    if (!Number.isInteger(u) || u < 0 || u >= vertexCount) {
      throw new RangeError(`Simpul ${u} di luar rentang [0, ${vertexCount}).`);
    }
  }
}
