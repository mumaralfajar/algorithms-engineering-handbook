export interface PatternMatch {
  readonly startIndex: number;
  readonly patternIndex: number;
}

interface AcNode {
  readonly next: Map<number, number>;
  fail: number;
  outputLink: number;
  readonly patternIds: number[];
}

export class AhoCorasickAutomaton {
  private readonly nodes: AcNode[] = [
    { next: new Map(), fail: 0, outputLink: 0, patternIds: [] },
  ];
  private readonly patternLengths: Int32Array;

  private constructor(patternLengths: Int32Array) {
    this.patternLengths = patternLengths;
  }

  public static build(patterns: readonly string[]): AhoCorasickAutomaton {
    const lengths = new Int32Array(patterns.length);
    const ac = new AhoCorasickAutomaton(lengths);

    for (let pIdx = 0; pIdx < patterns.length; pIdx++) {
      const pat = patterns[pIdx]!;
      lengths[pIdx] = pat.length;
      if (pat.length === 0) continue;

      let cur = 0;
      for (let i = 0; i < pat.length; i++) {
        const ch = pat.charCodeAt(i);
        let next = ac.nodes[cur]!.next.get(ch);
        if (next === undefined) {
          next = ac.nodes.length;
          ac.nodes.push({ next: new Map(), fail: 0, outputLink: 0, patternIds: [] });
          ac.nodes[cur]!.next.set(ch, next);
        }
        cur = next;
      }
      ac.nodes[cur]!.patternIds.push(pIdx);
    }

    const queue: number[] = [];
    for (const child of ac.nodes[0]!.next.values()) {
      ac.nodes[child]!.fail = 0;
      ac.nodes[child]!.outputLink = 0;
      queue.push(child);
    }

    let head = 0;
    while (head < queue.length) {
      const u = queue[head++]!;
      for (const [ch, v] of ac.nodes[u]!.next) {
        let f = ac.nodes[u]!.fail;
        while (f !== 0 && !ac.nodes[f]!.next.has(ch)) {
          f = ac.nodes[f]!.fail;
        }
        const failTarget = ac.nodes[f]!.next.get(ch) ?? 0;
        ac.nodes[v]!.fail = failTarget;
        ac.nodes[v]!.outputLink =
          ac.nodes[failTarget]!.patternIds.length > 0
            ? failTarget
            : ac.nodes[failTarget]!.outputLink;
        queue.push(v);
      }
    }

    return ac;
  }

  public findAllMatches(text: string): PatternMatch[] {
    const results: PatternMatch[] = [];
    let state = 0;

    for (let i = 0; i < text.length; i++) {
      const ch = text.charCodeAt(i);
      while (state !== 0 && !this.nodes[state]!.next.has(ch)) {
        state = this.nodes[state]!.fail;
      }
      state = this.nodes[state]!.next.get(ch) ?? 0;

      for (let out = state; out !== 0; out = this.nodes[out]!.outputLink) {
        for (const pIdx of this.nodes[out]!.patternIds) {
          results.push({
            startIndex: i - this.patternLengths[pIdx]! + 1,
            patternIndex: pIdx,
          });
        }
      }
    }

    results.sort((a, b) =>
      a.startIndex !== b.startIndex
        ? a.startIndex - b.startIndex
        : a.patternIndex - b.patternIndex
    );
    return results;
  }
}

export function buildSuffixArray(s: string): Int32Array {
  const n = s.length;
  if (n === 0) return new Int32Array(0);
  if (n === 1) return new Int32Array([0]);

  const sa = new Int32Array(n);
  const rk = new Int32Array(n);
  const tmp = new Int32Array(n);

  let alphabet = 256;
  for (let i = 0; i < n; i++) {
    const c = s.charCodeAt(i);
    if (c >= alphabet) alphabet = c + 1;
  }
  let cnt = new Int32Array(Math.max(alphabet, n));

  for (let i = 0; i < n; i++) {
    const c = s.charCodeAt(i);
    rk[i] = c;
    cnt[c] = cnt[c]! + 1;
  }
  for (let i = 1; i < alphabet; i++) cnt[i] = cnt[i]! + cnt[i - 1]!;
  for (let i = n - 1; i >= 0; i--) {
    const r = rk[i]!;
    cnt[r] = cnt[r]! - 1;
    sa[cnt[r]!] = i;
  }

  for (let k = 1; k < n; k <<= 1) {
    let p = 0;
    for (let i = n - k; i < n; i++) tmp[p++] = i;
    for (let i = 0; i < n; i++) {
      if (sa[i]! >= k) tmp[p++] = sa[i]! - k;
    }

    const classes = Math.max(alphabet, n);
    if (cnt.length < classes) cnt = new Int32Array(classes);
    cnt.fill(0, 0, classes);

    for (let i = 0; i < n; i++) {
      const r = rk[tmp[i]!]!;
      cnt[r] = cnt[r]! + 1;
    }
    for (let i = 1; i < classes; i++) cnt[i] = cnt[i]! + cnt[i - 1]!;
    for (let i = n - 1; i >= 0; i--) {
      const idx = tmp[i]!;
      const r = rk[idx]!;
      cnt[r] = cnt[r]! - 1;
      sa[cnt[r]!] = idx;
    }

    tmp[sa[0]!] = 0;
    let rankCount = 1;
    for (let i = 1; i < n; i++) {
      const cur = sa[i]!;
      const prev = sa[i - 1]!;
      const cur2 = cur + k < n ? rk[cur + k]! : -1;
      const prev2 = prev + k < n ? rk[prev + k]! : -1;
      if (rk[cur] !== rk[prev] || cur2 !== prev2) rankCount++;
      tmp[cur] = rankCount - 1;
    }
    rk.set(tmp);
    alphabet = rankCount;
    if (rankCount === n) break;
  }

  return sa;
}

export function buildLcpArray(s: string, sa: Int32Array): Int32Array {
  const n = s.length;
  if (n <= 1) return new Int32Array(0);

  const rank = new Int32Array(n);
  for (let i = 0; i < n; i++) rank[sa[i]!] = i;

  const lcp = new Int32Array(n - 1);
  let k = 0;
  for (let i = 0; i < n; i++) {
    const r = rank[i]!;
    if (r === n - 1) {
      k = 0;
      continue;
    }
    const j = sa[r + 1]!;
    while (i + k < n && j + k < n && s.charCodeAt(i + k) === s.charCodeAt(j + k)) k++;
    lcp[r] = k;
    if (k > 0) k--;
  }
  return lcp;
}
