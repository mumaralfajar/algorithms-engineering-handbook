export function computePrefixFunction(pattern: string): Int32Array {
  const m = pattern.length;
  const pi = new Int32Array(m);
  for (let i = 1; i < m; i++) {
    let j = pi[i - 1]!;
    while (j > 0 && pattern.charCodeAt(i) !== pattern.charCodeAt(j)) {
      j = pi[j - 1]!;
    }
    if (pattern.charCodeAt(i) === pattern.charCodeAt(j)) {
      j++;
    }
    pi[i] = j;
  }
  return pi;
}

export function kmpSearch(text: string, pattern: string): number[] {
  const matches: number[] = [];
  const m = pattern.length;
  const n = text.length;
  if (m === 0 || m > n) return matches;

  const pi = computePrefixFunction(pattern);
  let j = 0;
  for (let i = 0; i < n; i++) {
    while (j > 0 && text.charCodeAt(i) !== pattern.charCodeAt(j)) {
      j = pi[j - 1]!;
    }
    if (text.charCodeAt(i) === pattern.charCodeAt(j)) {
      j++;
    }
    if (j === m) {
      matches.push(i - m + 1);
      j = pi[j - 1]!;
    }
  }
  return matches;
}

export function computeZArray(sequence: Int32Array): Int32Array {
  const n = sequence.length;
  const z = new Int32Array(n);
  let l = 0;
  let r = 0;
  for (let i = 1; i < n; i++) {
    if (i <= r) {
      z[i] = Math.min(r - i + 1, z[i - l]!);
    }
    while (i + z[i]! < n && sequence[z[i]!] === sequence[i + z[i]!]) {
      z[i] = z[i]! + 1;
    }
    if (i + z[i]! - 1 > r) {
      l = i;
      r = i + z[i]! - 1;
    }
  }
  return z;
}

export function zAlgorithmSearch(text: string, pattern: string): number[] {
  const matches: number[] = [];
  const m = pattern.length;
  const n = text.length;
  if (m === 0 || m > n) return matches;

  const combined = new Int32Array(m + 1 + n);
  for (let i = 0; i < m; i++) combined[i] = pattern.charCodeAt(i);
  combined[m] = -1;
  for (let i = 0; i < n; i++) combined[m + 1 + i] = text.charCodeAt(i);

  const z = computeZArray(combined);
  for (let i = m + 1; i < combined.length; i++) {
    if (z[i] === m) {
      matches.push(i - m - 1);
    }
  }
  return matches;
}

export function rabinKarpSearch(text: string, pattern: string): number[] {
  const mod = 1_000_000_007;
  const base = 257; // 257 * mod < 2^53 (aman tanpa presisi hilang di number JS)

  const matches: number[] = [];
  const m = pattern.length;
  const n = text.length;
  if (m === 0 || m > n) return matches;

  let patHash = 0;
  let winHash = 0;
  let highPow = 1;

  for (let i = 0; i < m - 1; i++) {
    highPow = (highPow * base) % mod;
  }
  for (let i = 0; i < m; i++) {
    patHash = (patHash * base + pattern.charCodeAt(i) + 1) % mod;
    winHash = (winHash * base + text.charCodeAt(i) + 1) % mod;
  }

  for (let i = 0; i <= n - m; i++) {
    if (winHash === patHash && text.startsWith(pattern, i)) {
      matches.push(i);
    }
    if (i < n - m) {
      const removed = ((text.charCodeAt(i) + 1) * highPow) % mod;
      winHash = (winHash - removed + mod) % mod;
      winHash = (winHash * base + text.charCodeAt(i + m) + 1) % mod;
    }
  }
  return matches;
}
