import { describe, expect, it } from 'vitest';
import {
  countingSortStable,
  radixSortInt32,
  radixSortUint32,
} from '../src/linearSort.js';

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('Counting Sort & Radix Sort (TypedArray)', () => {
  it('countingSortStable mempertahankan urutan relatif elemen bernilai sama', () => {
    const items = [
      { key: 3, id: 0 },
      { key: 1, id: 1 },
      { key: 3, id: 2 },
      { key: 0, id: 3 },
      { key: 1, id: 4 },
    ];
    const sorted = countingSortStable(items, (x) => x.key, 5);
    expect(sorted).toEqual([
      { key: 0, id: 3 },
      { key: 1, id: 1 },
      { key: 1, id: 4 },
      { key: 3, id: 0 },
      { key: 3, id: 2 },
    ]);
  });

  it('radixSortUint32 mengurutkan 10.000 uint32 acak identik dengan Array.sort', () => {
    const rng = createRng(202610);
    const arr = new Uint32Array(10_000);
    for (let i = 0; i < arr.length; i++) {
      arr[i] = Math.floor(rng() * 0xffff_ffff);
    }
    const sorted = radixSortUint32(arr);
    const expected = Array.from(arr).sort((a, b) => a - b);
    expect(Array.from(sorted)).toEqual(expected);
  });

  it('radixSortInt32 menangani INT32_MIN, negatif, nol, dan INT32_MAX secara akurat', () => {
    const extremes = new Int32Array([0, -1, 2_147_483_647, -2_147_483_648, 1, -42, 42]);
    expect(Array.from(radixSortInt32(extremes))).toEqual([
      -2_147_483_648, -42, -1, 0, 1, 42, 2_147_483_647,
    ]);

    const rng = createRng(1010);
    const randomSigned = new Int32Array(5000);
    for (let i = 0; i < randomSigned.length; i++) {
      randomSigned[i] = ((rng() * 0xffff_ffff) >>> 0) | 0;
    }
    const expected = Array.from(randomSigned).sort((a, b) => a - b);
    expect(Array.from(radixSortInt32(randomSigned))).toEqual(expected);
  });
});
