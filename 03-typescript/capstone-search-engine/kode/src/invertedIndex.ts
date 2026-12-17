/**
 * PostingsList kontigu berbasis Uint32Array dinamis dengan doubling 2x.
 * Menjaga daftar docId terurut menaik ketat dan term frequency (tf) paralel.
 */
class PostingsBucket {
  private docIds: Uint32Array;
  private freqs: Uint32Array;
  private count = 0;

  public constructor(initialCapacity = 4) {
    this.docIds = new Uint32Array(initialCapacity);
    this.freqs = new Uint32Array(initialCapacity);
  }

  public get length(): number {
    return this.count;
  }

  public docIdsView(): Uint32Array {
    return this.docIds.subarray(0, this.count);
  }

  public freqsView(): Uint32Array {
    return this.freqs.subarray(0, this.count);
  }

  public upsert(docId: number, tf: number): void {
    if (this.count === 0 || docId > this.docIds[this.count - 1]!) {
      this.ensureCapacity(this.count + 1);
      this.docIds[this.count] = docId;
      this.freqs[this.count] = tf;
      this.count += 1;
      return;
    }

    const pos = this.lowerBound(docId);
    if (pos < this.count && this.docIds[pos] === docId) {
      this.freqs[pos] = tf;
      return;
    }

    this.ensureCapacity(this.count + 1);
    for (let i = this.count; i > pos; i--) {
      this.docIds[i] = this.docIds[i - 1]!;
      this.freqs[i] = this.freqs[i - 1]!;
    }
    this.docIds[pos] = docId;
    this.freqs[pos] = tf;
    this.count += 1;
  }

  public remove(docId: number): boolean {
    const pos = this.lowerBound(docId);
    if (pos >= this.count || this.docIds[pos] !== docId) {
      return false;
    }
    for (let i = pos; i < this.count - 1; i++) {
      this.docIds[i] = this.docIds[i + 1]!;
      this.freqs[i] = this.freqs[i + 1]!;
    }
    this.count -= 1;
    return true;
  }

  public getFreq(docId: number): number {
    const pos = this.lowerBound(docId);
    if (pos < this.count && this.docIds[pos] === docId) {
      return this.freqs[pos]!;
    }
    return 0;
  }

  private lowerBound(docId: number): number {
    let lo = 0;
    let hi = this.count;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (this.docIds[mid]! < docId) {
        lo = mid + 1;
      } else {
        hi = mid;
      }
    }
    return lo;
  }

  private ensureCapacity(minCap: number): void {
    if (minCap <= this.docIds.length) {
      return;
    }
    const nextCap = Math.max(this.docIds.length * 2, minCap);
    const nextDocs = new Uint32Array(nextCap);
    const nextFreqs = new Uint32Array(nextCap);
    nextDocs.set(this.docIds.subarray(0, this.count));
    nextFreqs.set(this.freqs.subarray(0, this.count));
    this.docIds = nextDocs;
    this.freqs = nextFreqs;
  }
}

/**
 * Irisan dua postings list terurut menaik ketat dalam O(m + n).
 */
export function intersectPostings(a: Uint32Array, b: Uint32Array): Uint32Array {
  const maxLen = Math.min(a.length, b.length);
  const tmp = new Uint32Array(maxLen);
  let i = 0;
  let j = 0;
  let k = 0;

  while (i < a.length && j < b.length) {
    const da = a[i]!;
    const db = b[j]!;
    if (da === db) {
      tmp[k++] = da;
      i++;
      j++;
    } else if (da < db) {
      i++;
    } else {
      j++;
    }
  }
  const result = new Uint32Array(k);
  result.set(tmp.subarray(0, k));
  return result;
}

/**
 * Gabungan dua postings list terurut menaik ketat tanpa duplikat dalam O(m + n).
 */
export function unionPostings(a: Uint32Array, b: Uint32Array): Uint32Array {
  const tmp = new Uint32Array(a.length + b.length);
  let i = 0;
  let j = 0;
  let k = 0;

  while (i < a.length && j < b.length) {
    const da = a[i]!;
    const db = b[j]!;
    if (da === db) {
      tmp[k++] = da;
      i++;
      j++;
    } else if (da < db) {
      tmp[k++] = da;
      i++;
    } else {
      tmp[k++] = db;
      j++;
    }
  }
  while (i < a.length) {
    tmp[k++] = a[i++]!;
  }
  while (j < b.length) {
    tmp[k++] = b[j++]!;
  }
  const result = new Uint32Array(k);
  result.set(tmp.subarray(0, k));
  return result;
}

/**
 * InvertedIndex berbasis Hash Map -> Uint32Array postings list terurut.
 */
export class InvertedIndex {
  private readonly index = new Map<string, PostingsBucket>();
  private readonly docTerms = new Map<number, string[]>();

  public get documentCount(): number {
    return this.docTerms.size;
  }

  public get termCount(): number {
    return this.index.size;
  }

  public vocabulary(): string[] {
    return Array.from(this.index.keys());
  }

  public upsertDocument(docId: number, tokens: readonly string[]): void {
    if (!Number.isInteger(docId) || docId < 0 || docId > 0xffff_ffff) {
      throw new RangeError(`docId harus uint32 valid: ${docId}`);
    }

    // Hapus posting lama jika docId sudah pernah diindeks
    const prevTerms = this.docTerms.get(docId);
    if (prevTerms !== undefined) {
      for (const term of prevTerms) {
        const bucket = this.index.get(term);
        if (bucket !== undefined) {
          bucket.remove(docId);
          if (bucket.length === 0) {
            this.index.delete(term);
          }
        }
      }
    }

    const tfMap = new Map<string, number>();
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i]!;
      tfMap.set(token, (tfMap.get(token) ?? 0) + 1);
    }

    const uniqueTerms: string[] = [];
    for (const [term, tf] of tfMap) {
      uniqueTerms.push(term);
      let bucket = this.index.get(term);
      if (bucket === undefined) {
        bucket = new PostingsBucket();
        this.index.set(term, bucket);
      }
      bucket.upsert(docId, tf);
    }
    this.docTerms.set(docId, uniqueTerms);
  }

  public documentFrequency(term: string): number {
    return this.index.get(term)?.length ?? 0;
  }

  public termFrequency(term: string, docId: number): number {
    return this.index.get(term)?.getFreq(docId) ?? 0;
  }

  public postings(term: string): Uint32Array {
    const bucket = this.index.get(term);
    return bucket === undefined ? new Uint32Array(0) : bucket.docIdsView().slice();
  }

  public searchAnd(terms: readonly string[]): Uint32Array {
    if (terms.length === 0) {
      return new Uint32Array(0);
    }
    const lists: Uint32Array[] = [];
    for (const term of terms) {
      const bucket = this.index.get(term);
      if (bucket === undefined || bucket.length === 0) {
        return new Uint32Array(0);
      }
      lists.push(bucket.docIdsView().slice());
    }
    // Urutkan dari postings list terpendek agar irisan dini meminimalkan pekerjaan
    lists.sort((a, b) => a.length - b.length);
    let acc = lists[0]!;
    for (let i = 1; i < lists.length; i++) {
      acc = intersectPostings(acc, lists[i]!);
      if (acc.length === 0) {
        return acc;
      }
    }
    return acc;
  }

  public searchOr(terms: readonly string[]): Uint32Array {
    let acc: Uint32Array = new Uint32Array(0);
    for (const term of terms) {
      const bucket = this.index.get(term);
      if (bucket !== undefined && bucket.length > 0) {
        acc = unionPostings(acc, bucket.docIdsView());
      }
    }
    return acc;
  }

  public assertInvariants(): void {
    for (const [term, bucket] of this.index) {
      const docs = bucket.docIdsView();
      const freqs = bucket.freqsView();
      if (docs.length === 0 || docs.length !== freqs.length) {
        throw new Error(`Invariant gagal pada term "${term}": panjang tidak konsisten`);
      }
      for (let i = 0; i < docs.length; i++) {
        if (freqs[i]! <= 0) {
          throw new Error(`Invariant gagal pada term "${term}": tf harus > 0`);
        }
        if (i > 0 && docs[i - 1]! >= docs[i]!) {
          throw new Error(`Invariant gagal pada term "${term}": docId tidak terurut ketat`);
        }
        if (!this.docTerms.has(docs[i]!)) {
          throw new Error(`Invariant gagal: docId ${docs[i]} tidak terdaftar`);
        }
      }
    }
  }
}
