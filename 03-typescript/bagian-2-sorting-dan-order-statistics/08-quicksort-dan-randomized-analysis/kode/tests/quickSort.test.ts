import { describe, expect, it } from 'vitest';
import {
  introSort,
  quickSort3Way,
  quickSortHoare,
  quickSortLomuto,
} from '../src/quickSort.js';

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('Quicksort (Lomuto, Hoare, 3-Way) & IntroSort', () => {
  it('seluruh varian cocok dengan Array.sort pada data acak, terurut, dan organ-pipe', () => {
    const rng = createRng(202608);
    const randomArr = Array.from({ length: 1000 }, () => Math.floor(rng() * 5000) - 2500);
    const sortedArr = Array.from({ length: 500 }, (_, i) => i);
    const organPipe = [
      ...Array.from({ length: 250 }, (_, i) => i),
      ...Array.from({ length: 250 }, (_, i) => 250 - i),
    ];

    for (const base of [[], [5], randomArr, sortedArr, organPipe]) {
      const expected = [...base].sort((a, b) => a - b);
      for (const fn of [quickSortLomuto, quickSortHoare, quickSort3Way, introSort]) {
        const copy = [...base];
        fn(copy);
        expect(copy).toEqual(expected);
      }
    }
  });

  it('quickSort3Way & introSort menangani 5.000 elemen identik tanpa degenerasi stack', () => {
    const identical = new Array<number>(5000).fill(42);
    const a = [...identical];
    const b = [...identical];
    quickSort3Way(a);
    introSort(b);
    expect(a).toEqual(identical);
    expect(b).toEqual(identical);
  });
});
