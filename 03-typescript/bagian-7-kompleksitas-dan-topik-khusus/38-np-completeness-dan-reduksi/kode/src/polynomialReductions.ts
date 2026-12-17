export type ThreeClause = readonly [number, number, number];

export interface UndirectedGraph {
  readonly vertexCount: number;
  readonly adj: readonly (readonly boolean[])[];
}

export interface CliqueInstance {
  readonly graph: UndirectedGraph;
  readonly k: number;
}

export interface VertexCoverInstance {
  readonly graph: UndirectedGraph;
  readonly k: number;
}

/**
 * Mereduksi 3-SAT dengan m klausa menjadi CLIQUE dengan 3m simpul dan target k = m.
 */
export function reduceThreeSatToClique(clauses: readonly ThreeClause[]): CliqueInstance {
  if (clauses.length === 0) {
    throw new Error('Daftar klausa tidak boleh kosong.');
  }
  const m = clauses.length;
  const n = 3 * m;
  const adj: boolean[][] = Array.from({ length: n }, () => Array<boolean>(n).fill(false));

  for (let i = 0; i < m; i++) {
    const ci = clauses[i]!;
    for (let p = 0; p < 3; p++) {
      const u = 3 * i + p;
      const litU = ci[p]!;
      for (let j = i + 1; j < m; j++) {
        const cj = clauses[j]!;
        for (let q = 0; q < 3; q++) {
          const v = 3 * j + q;
          const litV = cj[q]!;
          if (litU !== -litV) {
            adj[u]![v] = true;
            adj[v]![u] = true;
          }
        }
      }
    }
  }
  return { graph: { vertexCount: n, adj }, k: m };
}

/**
 * Mereduksi CLIQUE(G, k) menjadi VERTEX-COVER(G_bar, |V| - k).
 */
export function reduceCliqueToVertexCover(instance: CliqueInstance): VertexCoverInstance {
  const n = instance.graph.vertexCount;
  const orig = instance.graph.adj;
  const comp: boolean[][] = Array.from({ length: n }, () => Array<boolean>(n).fill(false));
  for (let u = 0; u < n; u++) {
    for (let v = u + 1; v < n; v++) {
      if (!orig[u]![v]) {
        comp[u]![v] = true;
        comp[v]![u] = true;
      }
    }
  }
  return { graph: { vertexCount: n, adj: comp }, k: n - instance.k };
}

function evalLit(lit: number, mask: number): boolean {
  const idx = Math.abs(lit) - 1;
  const val = ((mask >> idx) & 1) !== 0;
  return lit > 0 ? val : !val;
}

export function solveThreeSatBruteForce(
  numVars: number,
  clauses: readonly ThreeClause[]
): boolean {
  if (numVars <= 0 || numVars > 20) {
    throw new RangeError('numVars harus di antara 1..20.');
  }
  const total = 1 << numVars;
  for (let mask = 0; mask < total; mask++) {
    let ok = true;
    for (const [l1, l2, l3] of clauses) {
      if (!evalLit(l1, mask) && !evalLit(l2, mask) && !evalLit(l3, mask)) {
        ok = false;
        break;
      }
    }
    if (ok) {
      return true;
    }
  }
  return false;
}

export function hasCliqueBruteForce(instance: CliqueInstance): boolean {
  const n = instance.graph.vertexCount;
  const k = instance.k;
  if (k <= 0) return true;
  if (k > n) return false;
  const adj = instance.graph.adj;
  const chosen = new Int32Array(k);

  function search(start: number, depth: number): boolean {
    if (depth === k) return true;
    if (n - start < k - depth) return false;
    for (let v = start; v < n; v++) {
      let ok = true;
      for (let i = 0; i < depth; i++) {
        if (!adj[v]![chosen[i]!]) {
          ok = false;
          break;
        }
      }
      if (ok) {
        chosen[depth] = v;
        if (search(v + 1, depth + 1)) return true;
      }
    }
    return false;
  }

  return search(0, 0);
}

export function hasVertexCoverBruteForce(instance: VertexCoverInstance): boolean {
  const n = instance.graph.vertexCount;
  const k = instance.k;
  if (k < 0) return false;
  if (k >= n) return true;
  const adj = instance.graph.adj;
  const total = 1 << n;

  for (let mask = 0; mask < total; mask++) {
    let bits = 0;
    for (let i = 0; i < n; i++) {
      if ((mask & (1 << i)) !== 0) bits++;
    }
    if (bits > k) continue;
    let coversAll = true;
    for (let u = 0; u < n && coversAll; u++) {
      for (let v = u + 1; v < n; v++) {
        if (adj[u]![v] && (mask & (1 << u)) === 0 && (mask & (1 << v)) === 0) {
          coversAll = false;
          break;
        }
      }
    }
    if (coversAll) return true;
  }
  return false;
}
