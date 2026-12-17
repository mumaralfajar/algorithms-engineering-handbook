import { describe, expect, it } from 'vitest';
import { SearchEngineM1 } from '../src/searchEngineM1.js';
import { tokenize } from '../src/tokenizer.js';

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('Capstone Full-Text Search Engine M1', () => {
  it('menormalkan token, menghitung tf/df, dan menangani penyisipan docId acak', () => {
    const engine = new SearchEngineM1(new Set(['dan', 'di']));
    engine.indexDocument(50, 'Algoritma Hash Table di V8');
    engine.indexDocument(10, 'Struktur data dan algoritma, algoritma cepat!');
    engine.indexDocument(30, 'V8 TypedArray untuk struktur data');

    engine.assertInvariants();
    expect(engine.documentCount).toBe(3);
    expect(engine.documentFrequency('algoritma')).toBe(2);
    expect(engine.termFrequency('algoritma', 10)).toBe(2);
    expect(engine.termFrequency('dan', 10)).toBe(0);

    // Hasil wajib terurut menaik ketat
    expect(Array.from(engine.searchAnd('algoritma struktur'))).toEqual([10]);
    expect(Array.from(engine.searchOr('hash typedarray'))).toEqual([30, 50]);
    expect(Array.from(engine.searchAnd('tidakada'))).toEqual([]);
    expect(Array.from(engine.searchAnd(''))).toEqual([]);
  });

  it('memperbarui dokumen ber-ID sama secara idempoten', () => {
    const engine = new SearchEngineM1();
    engine.indexDocument(1, 'binary search tree');
    engine.indexDocument(1, 'red black tree');
    engine.assertInvariants();

    expect(engine.documentCount).toBe(1);
    expect(engine.documentFrequency('binary')).toBe(0);
    expect(Array.from(engine.searchAnd('red tree'))).toEqual([1]);
  });

  it('lolos fuzz differential oracle 1.000 dokumen untuk query AND dan OR', () => {
    const rng = createRng(202607);
    const vocab = [
      'alpha',
      'beta',
      'gamma',
      'delta',
      'hash',
      'tree',
      'graph',
      'sort',
      'heap',
      'cache',
      'index',
      'query',
    ];
    const engine = new SearchEngineM1();
    const oracleDocs = new Map<number, Set<string>>();

    for (let i = 0; i < 1000; i++) {
      // Gunakan docId acak (termasuk di luar urutan) dan sesekali timpa docId lama
      const docId = Math.floor(rng() * 1200);
      const wordCount = 3 + Math.floor(rng() * 8);
      const words: string[] = [];
      for (let w = 0; w < wordCount; w++) {
        words.push(vocab[Math.floor(rng() * vocab.length)]!);
      }
      const text = words.join(' ');
      engine.indexDocument(docId, text);
      oracleDocs.set(docId, new Set(tokenize(text)));
    }

    engine.assertInvariants();

    for (let q = 0; q < 100; q++) {
      const termCount = 1 + Math.floor(rng() * 3);
      const qTerms: string[] = [];
      for (let t = 0; t < termCount; t++) {
        qTerms.push(vocab[Math.floor(rng() * vocab.length)]!);
      }
      const uniqueQ = Array.from(new Set(qTerms));
      const query = uniqueQ.join(' ');

      const expectedAnd = Array.from(oracleDocs.entries())
        .filter(([, tokens]) => uniqueQ.every((t) => tokens.has(t)))
        .map(([id]) => id)
        .sort((a, b) => a - b);

      const expectedOr = Array.from(oracleDocs.entries())
        .filter(([, tokens]) => uniqueQ.some((t) => tokens.has(t)))
        .map(([id]) => id)
        .sort((a, b) => a - b);

      expect(Array.from(engine.searchAnd(query))).toEqual(expectedAnd);
      expect(Array.from(engine.searchOr(query))).toEqual(expectedOr);
    }
  });
});
