/**
 * Fenwick Tree berbasis Int32Array untuk skor popularitas dokumen dinamis O(log N).
 * Mendukung docId dalam rentang [0, maxDocuments).
 */
export class PopularityFenwick {
  public readonly maxDocuments: number;
  private readonly bit: Int32Array;
  private readonly scores: Int32Array;

  public constructor(maxDocuments = 4096) {
    if (!Number.isInteger(maxDocuments) || maxDocuments < 1) {
      throw new RangeError('maxDocuments harus bilangan bulat >= 1');
    }
    this.maxDocuments = maxDocuments;
    this.bit = new Int32Array(maxDocuments + 1);
    this.scores = new Int32Array(maxDocuments);
  }

  public recordClick(docId: number, weight = 1): void {
    this.checkDocId(docId);
    this.scores[docId] = this.scores[docId]! + weight;
    for (let i = docId + 1; i <= this.maxDocuments; i += i & -i) {
      this.bit[i] = this.bit[i]! + weight;
    }
  }

  public documentScore(docId: number): number {
    this.checkDocId(docId);
    return this.scores[docId]!;
  }

  public prefixScore(inclusiveDocId: number): number {
    this.checkDocId(inclusiveDocId);
    let sum = 0;
    for (let i = inclusiveDocId + 1; i > 0; i -= i & -i) {
      sum += this.bit[i]!;
    }
    return sum;
  }

  public rangeScore(leftDocId: number, rightDocId: number): number {
    this.checkDocId(leftDocId);
    this.checkDocId(rightDocId);
    if (leftDocId > rightDocId) {
      throw new RangeError(`Rentang [${leftDocId}, ${rightDocId}] tidak valid`);
    }
    return this.prefixScore(rightDocId) - (leftDocId === 0 ? 0 : this.prefixScore(leftDocId - 1));
  }

  private checkDocId(docId: number): void {
    if (!Number.isInteger(docId) || docId < 0 || docId >= this.maxDocuments) {
      throw new RangeError(`docId ${docId} di luar rentang [0, ${this.maxDocuments})`);
    }
  }
}
