/**
 * Verifier waktu polinomial untuk masalah keputusan NP klasik:
 * Hamiltonian Cycle, Subset Sum (bigint bebas overflow), dan Boolean CNF-SAT.
 */
export function verifyHamiltonianCycle(
  vertexCount: number,
  adjacency: readonly (readonly boolean[])[],
  cycle: readonly number[]
): boolean {
  if (vertexCount <= 0 || adjacency.length !== vertexCount || cycle.length !== vertexCount) {
    return false;
  }
  for (let i = 0; i < vertexCount; i++) {
    const row = adjacency[i];
    if (!row || row.length !== vertexCount) {
      return false;
    }
  }

  const visited = new Uint8Array(vertexCount);
  for (let i = 0; i < vertexCount; i++) {
    const u = cycle[i]!;
    if (!Number.isInteger(u) || u < 0 || u >= vertexCount || visited[u] === 1) {
      return false;
    }
    visited[u] = 1;

    const v = cycle[(i + 1) % vertexCount]!;
    if (!Number.isInteger(v) || v < 0 || v >= vertexCount) {
      return false;
    }
    if (!adjacency[u]![v]) {
      return false;
    }
  }
  return true;
}

export function verifySubsetSum(
  numbers: readonly bigint[],
  target: bigint,
  chosenIndices: readonly number[]
): boolean {
  const used = new Uint8Array(numbers.length);
  let sum = 0n;
  for (const idx of chosenIndices) {
    if (!Number.isInteger(idx) || idx < 0 || idx >= numbers.length || used[idx] === 1) {
      return false;
    }
    used[idx] = 1;
    sum += numbers[idx]!;
  }
  return sum === target;
}

export function verifySatAssignment(
  numVars: number,
  cnf: readonly (readonly number[])[],
  assignment: readonly boolean[]
): boolean {
  if (numVars <= 0 || assignment.length !== numVars) {
    return false;
  }
  for (const clause of cnf) {
    if (clause.length === 0) {
      return false;
    }
    let satisfied = false;
    for (const lit of clause) {
      if (lit === 0) {
        return false;
      }
      const varIdx = Math.abs(lit) - 1;
      if (varIdx >= numVars) {
        return false;
      }
      const val = assignment[varIdx]!;
      if ((lit > 0 && val) || (lit < 0 && !val)) {
        satisfied = true;
        break;
      }
    }
    if (!satisfied) {
      return false;
    }
  }
  return true;
}
