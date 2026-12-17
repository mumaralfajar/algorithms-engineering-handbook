export interface ConnectivityResult {
  readonly bridges: [number, number][];
  readonly articulationPoints: number[];
}

export function kahnTopologicalSort(
  n: number,
  edges: readonly [number, number][]
): number[] | null {
  const adj: number[][] = Array.from({ length: n }, () => []);
  const inDegree = new Int32Array(n);

  for (const [u, v] of edges) {
    adj[u]!.push(v);
    inDegree[v] = inDegree[v]! + 1;
  }

  const queue: number[] = [];
  for (let i = 0; i < n; i++) {
    if (inDegree[i] === 0) queue.push(i);
  }

  const order: number[] = [];
  let head = 0;
  while (head < queue.length) {
    const u = queue[head++]!;
    order.push(u);
    for (const v of adj[u]!) {
      inDegree[v] = inDegree[v]! - 1;
      if (inDegree[v] === 0) queue.push(v);
    }
  }

  return order.length === n ? order : null;
}

export function tarjanScc(n: number, edges: readonly [number, number][]): number[][] {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) adj[u]!.push(v);

  const disc = new Int32Array(n).fill(-1);
  const low = new Int32Array(n);
  const onStack = new Uint8Array(n);
  const stack: number[] = [];
  const sccs: number[][] = [];
  let timer = 0;

  const strongConnect = (u: number): void => {
    disc[u] = low[u] = timer++;
    stack.push(u);
    onStack[u] = 1;

    for (const v of adj[u]!) {
      if (disc[v] === -1) {
        strongConnect(v);
        if (low[v]! < low[u]!) low[u] = low[v]!;
      } else if (onStack[v] === 1) {
        if (disc[v]! < low[u]!) low[u] = disc[v]!;
      }
    }

    if (low[u] === disc[u]) {
      const comp: number[] = [];
      while (true) {
        const w = stack.pop()!;
        onStack[w] = 0;
        comp.push(w);
        if (w === u) break;
      }
      sccs.push(comp);
    }
  };

  for (let i = 0; i < n; i++) {
    if (disc[i] === -1) strongConnect(i);
  }
  return sccs;
}

export function kosarajuScc(n: number, edges: readonly [number, number][]): number[][] {
  const adj: number[][] = Array.from({ length: n }, () => []);
  const rev: number[][] = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) {
    adj[u]!.push(v);
    rev[v]!.push(u);
  }

  const visited = new Uint8Array(n);
  const finishOrder: number[] = [];

  const dfs1 = (u: number): void => {
    visited[u] = 1;
    for (const v of adj[u]!) {
      if (visited[v] === 0) dfs1(v);
    }
    finishOrder.push(u);
  };

  for (let i = 0; i < n; i++) {
    if (visited[i] === 0) dfs1(i);
  }

  visited.fill(0);
  const sccs: number[][] = [];

  const dfs2 = (u: number, comp: number[]): void => {
    visited[u] = 1;
    comp.push(u);
    for (const v of rev[u]!) {
      if (visited[v] === 0) dfs2(v, comp);
    }
  };

  for (let i = finishOrder.length - 1; i >= 0; i--) {
    const u = finishOrder[i]!;
    if (visited[u] === 0) {
      const comp: number[] = [];
      dfs2(u, comp);
      sccs.push(comp);
    }
  }
  return sccs;
}

export function findBridgesAndArticulationPoints(
  n: number,
  undirectedEdges: readonly [number, number][]
): ConnectivityResult {
  const adj: { to: number; edgeId: number }[][] = Array.from({ length: n }, () => []);
  for (let id = 0; id < undirectedEdges.length; id++) {
    const [u, v] = undirectedEdges[id]!;
    if (u === v) continue;
    adj[u]!.push({ to: v, edgeId: id });
    adj[v]!.push({ to: u, edgeId: id });
  }

  const disc = new Int32Array(n).fill(-1);
  const low = new Int32Array(n);
  const isArticulation = new Uint8Array(n);
  const bridges: [number, number][] = [];
  let timer = 0;

  const dfs = (u: number, parentEdgeId: number): void => {
    disc[u] = low[u] = timer++;
    let children = 0;

    for (const { to: v, edgeId } of adj[u]!) {
      if (edgeId === parentEdgeId) continue;
      if (disc[v] !== -1) {
        if (disc[v]! < low[u]!) low[u] = disc[v]!;
      } else {
        children++;
        dfs(v, edgeId);
        if (low[v]! < low[u]!) low[u] = low[v]!;

        if (parentEdgeId !== -1 && low[v]! >= disc[u]!) {
          isArticulation[u] = 1;
        }
        if (low[v]! > disc[u]!) {
          bridges.push(u < v ? [u, v] : [v, u]);
        }
      }
    }

    if (parentEdgeId === -1 && children > 1) {
      isArticulation[u] = 1;
    }
  };

  for (let i = 0; i < n; i++) {
    if (disc[i] === -1) dfs(i, -1);
  }

  const articulationPoints: number[] = [];
  for (let i = 0; i < n; i++) {
    if (isArticulation[i] === 1) articulationPoints.push(i);
  }
  bridges.sort((a, b) => (a[0] !== b[0] ? a[0] - b[0] : a[1] - b[1]));
  return { bridges, articulationPoints };
}
