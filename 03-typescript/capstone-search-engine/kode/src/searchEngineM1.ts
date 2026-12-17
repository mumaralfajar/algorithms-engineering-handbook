import { InvertedIndex } from './invertedIndex.js';
import { tokenize } from './tokenizer.js';

/**
 * Fasad Capstone Mini Full-Text Search Engine Milestone M1:
 * Tokenizer + Inverted Index (Hash Map + Uint32Array postings list).
 */
export class SearchEngineM1 {
  private readonly index = new InvertedIndex();
  private readonly stopWords: ReadonlySet<string>;

  public constructor(stopWords: ReadonlySet<string> = new Set()) {
    this.stopWords = stopWords;
  }

  public get documentCount(): number {
    return this.index.documentCount;
  }

  public get termCount(): number {
    return this.index.termCount;
  }

  public indexDocument(docId: number, text: string): void {
    const tokens = tokenize(text, this.stopWords);
    this.index.upsertDocument(docId, tokens);
  }

  public searchAnd(query: string): Uint32Array {
    const terms = Array.from(new Set(tokenize(query, this.stopWords)));
    return this.index.searchAnd(terms);
  }

  public searchOr(query: string): Uint32Array {
    const terms = Array.from(new Set(tokenize(query, this.stopWords)));
    return this.index.searchOr(terms);
  }

  public documentFrequency(term: string): number {
    const [normalized] = tokenize(term, this.stopWords);
    if (normalized === undefined) {
      return 0;
    }
    return this.index.documentFrequency(normalized);
  }

  public termFrequency(term: string, docId: number): number {
    const [normalized] = tokenize(term, this.stopWords);
    if (normalized === undefined) {
      return 0;
    }
    return this.index.termFrequency(normalized, docId);
  }

  public postings(term: string): Uint32Array {
    const [normalized] = tokenize(term, this.stopWords);
    if (normalized === undefined) {
      return new Uint32Array(0);
    }
    return this.index.postings(normalized);
  }

  public vocabulary(): string[] {
    return this.index.vocabulary();
  }

  public assertInvariants(): void {
    this.index.assertInvariants();
  }
}
