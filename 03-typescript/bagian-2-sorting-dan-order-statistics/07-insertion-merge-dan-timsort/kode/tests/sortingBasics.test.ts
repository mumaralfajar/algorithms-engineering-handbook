import { describe, expect, it } from 'vitest';
import { insertionSort, mergeSort, timSortLite } from '../src/sortingBasics.js';

interface Item {
  readonly key: number;
  readonly id: number;
}

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const byKey = (a: Item, b: Item): number => a.key - b.key;

describe('Insertion Sort, Merge Sort & TimSort', () => {
  it('menjaga stabilitas urutan relatif untuk kunci duplikat', () => {
    const rng = createRng(202607);
    const base: Item[] = Array.from({ length: 200 }, (_, id) => ({
      key: Math.floor(rng() * 15),
      id,
    }));
    const expected = [...base].sort(byKey);

    const a1 = [...base];
    const a2 = [...base];
    const a3 = [...base];
    insertionSort(a1, byKey);
    mergeSort(a2, byKey);
    timSortLite(a3, byKey);

    expect(a1).toEqual(expected);
    expect(a2).toEqual(expected);
    expect(a3).toEqual(expected);
  });

  it('menangani array kosong, terurut, terbalik, dan penuh duplikat', () => {
    const cmp = (a: number, b: number): number => a - b;
    const cases: number[][] = [
      [],
      [42],
      [1, 2, 3, 4, 5, 6, 7],
      Array.from({ length: 120 }, (_, i) => 120 - i),
      Array.from({ length: 120 }, () => 7),
    ];
    for (const input of cases) {
      const expected = [...input].sort(cmp);
      const m = [...input];
      const t = [...input];
      mergeSort(m, cmp);
      timSortLite(t, cmp);
      expect(m).toEqual(expected);
      expect(t).toEqual(expected);
    }
  });
});
