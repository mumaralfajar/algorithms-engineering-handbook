export interface PhraseMatch {
  readonly pattern: string;
  readonly start: number;
  readonly end: number;
}

export interface SuffixIndex {
  readonly suffixArray: Int32Array;
  readonly lcp: Int32Array;
}

/**
 * Pencarian substring eksak KMP O(n + m) menggunakan prefix function (LPS).
 */
export function kmpSearch(text: string, pattern: string): number[] {
  const m = pattern.length;
  if (m === 0) {
    return [];
  }
  const n = text.length;
  if (m > n) {
    return [];
  }

  const lps = new Int32Array(m);
  let len = 0;
  for (let i = 1; i < m; ) {
    if (pattern.charCodeAt(i) === pattern.charCodeAt(len)) {
      lps[i++] = ++len;
    } else if (len > 0) {
      len = lps[len - 1]!;
    } else {
      lps[i++] = 0;
    }
  }

  const matches: number[] = [];
  let i = 0;
  let j = 0;
  while (i < n) {
    if (text.charCodeAt(i) === pattern.charCodeAt(j)) {
      i++;
      j++;
      if (j === m) {
        matches.push(i - m);
        j = lps[j - 1]!;
      }
    } else if (j > 0) {
      j = lps[j - 1]!;
    } else {
      i++;
    }
  }
  return matches;
}

interface AcNode {
  readonly next: Map<number, number>;
  fail: number;
  readonly outputs: string[];
}

/**
 * Automaton Aho-Corasick untuk pemindaian banyak frasa sekaligus dalam waktu O(n + m + z).
 */
export class AhoCorasickScanner {
  private readonly nodes: AcNode[] = [{ next: new Map(), fail: 0, outputs: [] }];
  private built = false;

  public addPattern(pattern: string): void {
    if (pattern.length === 0) {
      return;
    }
    this.built = false;
    let state = 0;
    for (let i = 0; i < pattern.length; i++) {
      const ch = pattern.charCodeAt(i);
      const cur = this.nodes[state]!;
      let nextState = cur.next.get(ch);
      if (nextState === undefined) {
        nextState = this.nodes.length;
        this.nodes.push({ next: new Map(), fail: 0, outputs: [] });
        cur.next.set(ch, nextState);
      }
      state = nextState;
    }
    this.nodes[state]!.outputs.push(pattern);
  }

  public build(): void {
    const queue: number[] = [];
    const root = this.nodes[0]!;
    for (const nextState of root.next.values()) {
      this.nodes[nextState]!.fail = 0;
      queue.push(nextState);
    }

    let head = 0;
    while (head < queue.length) {
      const u = queue[head++]!;
      const nodeU = this.nodes[u]!;
      for (const [ch, v] of nodeU.next.entries()) {
        let f = nodeU.fail;
        while (f !== 0 && !this.nodes[f]!.next.has(ch)) {
          f = this.nodes[f]!.fail;
        }
        const failTarget = this.nodes[f]!.next.get(ch) ?? 0;
        const nodeV = this.nodes[v]!;
        nodeV.fail = failTarget;
        for (const out of this.nodes[failTarget]!.outputs) {
          nodeV.outputs.push(out);
        }
        queue.push(v);
      }
    }
    this.built = true;
  }

  public scan(text: string): PhraseMatch[] {
    if (!this.built) {
      this.build();
    }
    const matches: PhraseMatch[] = [];
    let state = 0;
    for (let i = 0; i < text.length; i++) {
      const ch = text.charCodeAt(i);
      while (state !== 0 && !this.nodes[state]!.next.has(ch)) {
        state = this.nodes[state]!.fail;
      }
      state = this.nodes[state]!.next.get(ch) ?? 0;
      const outputs = this.nodes[state]!.outputs;
      for (let k = 0; k < outputs.length; k++) {
        const pat = outputs[k]!;
        matches.push({
          pattern: pat,
          start: i - pat.length + 1,
          end: i + 1,
        });
      }
    }
    return matches;
  }
}

/**
 * Membangun Suffix Array (prefix doubling O(n log^2 n)) dan LCP Array (Kasai O(n)).
 */
export function buildSuffixArrayAndLcp(text: string): SuffixIndex {
  const n = text.length;
  if (n === 0) {
    return { suffixArray: new Int32Array(0), lcp: new Int32Array(0) };
  }

  const saArr = Array.from({ length: n }, (_, i) => i);
  let rank = new Int32Array(n);
  let nextRank = new Int32Array(n);
  for (let i = 0; i < n; i++) {
    rank[i] = text.charCodeAt(i);
  }

  for (let step = 1; step < n; step <<= 1) {
    saArr.sort((a, b) => {
      if (rank[a]! !== rank[b]!) {
        return rank[a]! - rank[b]!;
      }
      const ra = a + step < n ? rank[a + step]! : -1;
      const rb = b + step < n ? rank[b + step]! : -1;
      return ra - rb;
    });

    nextRank[saArr[0]!] = 0;
    for (let i = 1; i < n; i++) {
      const prev = saArr[i - 1]!;
      const cur = saArr[i]!;
      const sameFirst = rank[prev]! === rank[cur]!;
      const prevSecond = prev + step < n ? rank[prev + step]! : -1;
      const curSecond = cur + step < n ? rank[cur + step]! : -1;
      nextRank[cur] = nextRank[prev]! + (sameFirst && prevSecond === curSecond ? 0 : 1);
    }

    const tmp = rank;
    rank = nextRank;
    nextRank = tmp;
    if (rank[saArr[n - 1]!] === n - 1) {
      break;
    }
  }

  const suffixArray = Int32Array.from(saArr);
  const inv = new Int32Array(n);
  for (let i = 0; i < n; i++) {
    inv[suffixArray[i]!] = i;
  }

  const lcp = new Int32Array(n);
  let k = 0;
  for (let i = 0; i < n; i++) {
    const r = inv[i]!;
    if (r === n - 1) {
      k = 0;
      continue;
    }
    const j = suffixArray[r + 1]!;
    while (i + k < n && j + k < n && text.charCodeAt(i + k) === text.charCodeAt(j + k)) {
      k++;
    }
    lcp[r] = k;
    if (k > 0) {
      k--;
    }
  }

  return { suffixArray, lcp };
}

function compareSuffixWithQuery(text: string, suffixStart: number, query: string): number {
  const maxLen = Math.min(text.length - suffixStart, query.length);
  for (let i = 0; i < maxLen; i++) {
    const diff = text.charCodeAt(suffixStart + i) - query.charCodeAt(i);
    if (diff !== 0) {
      return diff;
    }
  }
  return text.length - suffixStart < query.length ? -1 : 0;
}

export function countSubstringOccurrences(
  text: string,
  suffixArray: Int32Array,
  query: string
): number {
  if (query.length === 0 || suffixArray.length === 0) {
    return 0;
  }
  const n = suffixArray.length;

  let lo = 0;
  let hi = n;
  while (lo < hi) {
    const mid = lo + ((hi - lo) >>> 1);
    if (compareSuffixWithQuery(text, suffixArray[mid]!, query) < 0) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  const left = lo;

  lo = left;
  hi = n;
  while (lo < hi) {
    const mid = lo + ((hi - lo) >>> 1);
    if (compareSuffixWithQuery(text, suffixArray[mid]!, query) <= 0) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  return lo - left;
}
