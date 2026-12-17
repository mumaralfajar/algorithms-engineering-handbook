export interface Edge {
  readonly u: number;
  readonly v: number;
}

export interface KnapsackItem {
  readonly weight: number;
  readonly value: number;
}

export interface TspResult {
  readonly tour: Int32Array;
  readonly totalCost: number;
}

export interface KnapsackResult {
  readonly totalValue: number;
  readonly totalWeight: number;
}

export function vertexCover2Approx(vertexCount: number, edges: readonly Edge[]): number[] {
  if (vertexCount < 0) {
    throw new RangeError('vertexCount tidak boleh negatif.');
  }
  const covered = new Uint8Array(vertexCount);
  const cover: number[] = [];
  for (const e of edges) {
    if (e.u < 0 || e.u >= vertexCount || e.v < 0 || e.v >= vertexCount) {
      throw new RangeError('Simpul sisi di luar batas.');
    }
    if (covered[e.u] === 0 && covered[e.v] === 0) {
      covered[e.u] = 1;
      covered[e.v] = 1;
      cover.push(e.u);
      if (e.v !== e.u) {
        cover.push(e.v);
      }
    }
  }
  return cover;
}

export function metricTsp2Approx(dist: readonly (readonly number[])[]): TspResult {
  const n = dist.length;
  if (n === 0) {
    return { tour: new Int32Array(0), totalCost: 0 };
  }
  if (n === 1) {
    return { tour: new Int32Array([0]), totalCost: 0 };
  }

  const minEdge = new Float64Array(n).fill(Infinity);
  const parent = new Int32Array(n).fill(-1);
  const inMst = new Uint8Array(n);
  minEdge[0] = 0;

  for (let step = 0; step < n; step++) {
    let u = -1;
    for (let i = 0; i < n; i++) {
      if (inMst[i] === 0 && (u === -1 || minEdge[i]! < minEdge[u]!)) {
        u = i;
      }
    }
    inMst[u] = 1;
    const rowU = dist[u]!;
    for (let v = 0; v < n; v++) {
      if (inMst[v] === 0 && rowU[v]! < minEdge[v]!) {
        minEdge[v] = rowU[v]!;
        parent[v] = u;
      }
    }
  }

  const tree: number[][] = Array.from({ length: n }, () => []);
  for (let v = 1; v < n; v++) {
    const p = parent[v]!;
    if (p >= 0) {
      tree[p]!.push(v);
    }
  }

  const tour = new Int32Array(n);
  let cursor = 0;
  function preorder(u: number): void {
    tour[cursor++] = u;
    for (const v of tree[u]!) {
      preorder(v);
    }
  }
  preorder(0);

  let cost = 0;
  for (let i = 0; i < n; i++) {
    cost += dist[tour[i]!]![tour[(i + 1) % n]!]!;
  }
  return { tour, totalCost: cost };
}

export function knapsackFptas(
  items: readonly KnapsackItem[],
  capacity: number,
  epsilon: number
): KnapsackResult {
  if (capacity < 0) {
    throw new RangeError('Kapasitas tidak boleh negatif.');
  }
  if (epsilon <= 0 || epsilon >= 1) {
    throw new RangeError('epsilon harus di (0, 1).');
  }
  if (items.length === 0) {
    return { totalValue: 0, totalWeight: 0 };
  }

  let maxVal = 0;
  for (const item of items) {
    if (item.weight <= capacity && item.value > maxVal) {
      maxVal = item.value;
    }
  }
  if (maxVal === 0) {
    return { totalValue: 0, totalWeight: 0 };
  }

  const n = items.length;
  const k = (epsilon * maxVal) / n;
  const scaled = new Int32Array(n);
  let sumScaled = 0;
  for (let i = 0; i < n; i++) {
    const item = items[i]!;
    if (item.weight <= capacity) {
      const sv = k > 0 ? Math.floor(item.value / k) : item.value;
      scaled[i] = sv;
      sumScaled += sv;
    }
  }

  const minWeight = new Float64Array(sumScaled + 1).fill(Infinity);
  const exactValue = new Float64Array(sumScaled + 1);
  minWeight[0] = 0;

  for (let i = 0; i < n; i++) {
    const item = items[i]!;
    if (item.weight > capacity) continue;
    const sv = scaled[i]!;
    for (let v = sumScaled; v >= sv; v--) {
      const candW = minWeight[v - sv]! + item.weight;
      if (candW <= capacity) {
        const candVal = exactValue[v - sv]! + item.value;
        if (candW < minWeight[v]! || (candW === minWeight[v]! && candVal > exactValue[v]!)) {
          minWeight[v] = candW;
          exactValue[v] = candVal;
        }
      }
    }
  }

  let bestVal = 0;
  let bestWeight = 0;
  for (let v = 0; v <= sumScaled; v++) {
    if (minWeight[v]! <= capacity && exactValue[v]! > bestVal) {
      bestVal = exactValue[v]!;
      bestWeight = minWeight[v]!;
    }
  }
  return { totalValue: bestVal, totalWeight: bestWeight };
}
