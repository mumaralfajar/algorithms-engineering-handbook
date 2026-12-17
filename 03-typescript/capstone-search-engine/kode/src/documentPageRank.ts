export interface PageRankOptions {
  readonly dampingFactor?: number;
  readonly maxIterations?: number;
  readonly tolerance?: number;
}

export interface PageRankResult {
  readonly scores: Map<number, number>;
  readonly iterations: number;
  readonly residualL1: number;
  readonly totalMass: number;
}

/**
 * Menghitung PageRank menggunakan Power Iteration di atas Float64Array ganda.
 * Menangani dangling nodes (simpul tanpa out-link) agar massa probabilitas
 * selalu terjaga pada total = 1.0.
 */
export function computePageRank(
  docIds: readonly number[],
  links: readonly [number, number][],
  options: PageRankOptions = {}
): PageRankResult {
  const damping = options.dampingFactor ?? 0.85;
  const maxIterations = options.maxIterations ?? 100;
  const tolerance = options.tolerance ?? 1e-9;

  if (damping <= 0 || damping >= 1) {
    throw new RangeError(`dampingFactor harus di antara (0, 1): ${damping}`);
  }
  if (!Number.isInteger(maxIterations) || maxIterations <= 0) {
    throw new RangeError(`maxIterations harus positif: ${maxIterations}`);
  }

  const uniqueIds = Array.from(new Set(docIds)).sort((a, b) => a - b);
  const n = uniqueIds.length;
  if (n === 0) {
    return { scores: new Map(), iterations: 0, residualL1: 0, totalMass: 0 };
  }

  const idToIdx = new Map<number, number>();
  for (let i = 0; i < n; i++) {
    idToIdx.set(uniqueIds[i]!, i);
  }

  const outLinks: number[][] = Array.from({ length: n }, () => []);
  const seenEdges = new Set<string>();
  for (const [fromId, toId] of links) {
    const u = idToIdx.get(fromId);
    const v = idToIdx.get(toId);
    if (u === undefined || v === undefined || u === v) continue;
    const key = `${u}->${v}`;
    if (!seenEdges.has(key)) {
      seenEdges.add(key);
      outLinks[u]!.push(v);
    }
  }

  let rank = new Float64Array(n).fill(1 / n);
  let nextRank = new Float64Array(n);
  const teleportBase = (1 - damping) / n;

  let iterations = 0;
  let residualL1 = 0;

  for (let iter = 1; iter <= maxIterations; iter++) {
    iterations = iter;
    nextRank.fill(teleportBase);

    let danglingMass = 0;
    for (let u = 0; u < n; u++) {
      const outs = outLinks[u]!;
      const ru = rank[u]!;
      if (outs.length === 0) {
        danglingMass += ru;
      } else {
        const share = (damping * ru) / outs.length;
        for (let i = 0; i < outs.length; i++) {
          const v = outs[i]!;
          nextRank[v] = nextRank[v]! + share;
        }
      }
    }

    if (danglingMass > 0) {
      const danglingShare = (damping * danglingMass) / n;
      for (let i = 0; i < n; i++) {
        nextRank[i] = nextRank[i]! + danglingShare;
      }
    }

    residualL1 = 0;
    for (let i = 0; i < n; i++) {
      residualL1 += Math.abs(nextRank[i]! - rank[i]!);
    }

    const tmp = rank;
    rank = nextRank;
    nextRank = tmp;

    if (residualL1 < tolerance) {
      break;
    }
  }

  let totalMass = 0;
  const scores = new Map<number, number>();
  for (let i = 0; i < n; i++) {
    const val = rank[i]!;
    totalMass += val;
    scores.set(uniqueIds[i]!, val);
  }

  return { scores, iterations, residualL1, totalMass };
}
