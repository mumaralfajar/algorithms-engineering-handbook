export interface FuzzyTermMatch {
  readonly term: string;
  readonly distance: number;
}

/**
 * Menghitung Levenshtein Edit Distance dengan space optimization O(min(m, n))
 * menggunakan rolling Int32Array serta early length-difference & row-min cutoff.
 * Jika maxDistance diberikan dan jarak > maxDistance, mengembalikan maxDistance + 1.
 */
export function levenshteinDistance(
  a: string,
  b: string,
  maxDistance?: number
): number {
  if (maxDistance !== undefined && (!Number.isInteger(maxDistance) || maxDistance < 0)) {
    throw new RangeError(`maxDistance harus bilangan bulat non-negatif: ${maxDistance}`);
  }
  if (a === b) {
    return 0;
  }

  let s = a;
  let t = b;
  if (s.length < t.length) {
    s = b;
    t = a;
  }

  const m = s.length;
  const n = t.length;
  if (maxDistance !== undefined && m - n > maxDistance) {
    return maxDistance + 1;
  }
  if (n === 0) {
    return m;
  }

  let prev = new Int32Array(n + 1);
  let curr = new Int32Array(n + 1);
  for (let j = 0; j <= n; j++) {
    prev[j] = j;
  }

  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    const chS = s.charCodeAt(i - 1);
    let rowMin = i;

    for (let j = 1; j <= n; j++) {
      let cost: number;
      if (chS === t.charCodeAt(j - 1)) {
        cost = prev[j - 1]!;
      } else {
        const replaceCost = prev[j - 1]!;
        const deleteCost = prev[j]!;
        const insertCost = curr[j - 1]!;
        cost = 1 + Math.min(replaceCost, deleteCost, insertCost);
      }
      curr[j] = cost;
      if (cost < rowMin) {
        rowMin = cost;
      }
    }

    if (maxDistance !== undefined && rowMin > maxDistance) {
      return maxDistance + 1;
    }

    const tmp = prev;
    prev = curr;
    curr = tmp;
  }

  const result = prev[n]!;
  if (maxDistance !== undefined && result > maxDistance) {
    return maxDistance + 1;
  }
  return result;
}

/**
 * Mencari seluruh term di dictionary dalam jarak Levenshtein <= maxDistance
 * terhadap queryTerm, diurutkan berdasarkan distance menaik lalu leksikografis.
 */
export function fuzzyMatchTerms(
  queryTerm: string,
  dictionary: Iterable<string>,
  maxDistance: number
): FuzzyTermMatch[] {
  if (!Number.isInteger(maxDistance) || maxDistance < 0) {
    throw new RangeError(`maxDistance harus bilangan bulat non-negatif: ${maxDistance}`);
  }
  const matches: FuzzyTermMatch[] = [];
  for (const term of dictionary) {
    const distance = levenshteinDistance(queryTerm, term, maxDistance);
    if (distance <= maxDistance) {
      matches.push({ term, distance });
    }
  }
  matches.sort((x, y) =>
    x.distance !== y.distance ? x.distance - y.distance : x.term.localeCompare(y.term)
  );
  return matches;
}
