import { describe, expect, it } from 'vitest';
import { BPlusTree } from '../src/bPlusTree.js';

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('BPlusTree (Split, Borrow, Merge & RangeScan)', () => {
  it('rangeScan lintas leaf mengembalikan irisan terurut persis', () => {
    const tree = new BPlusTree<number, string>((a, b) => a - b, 2);
    for (let i = 100; i >= 1; i--) tree.put(i, `val-${i}`);
    tree.assertInvariants();
    expect(tree.height).toBeGreaterThanOrEqual(3);

    const slice = tree.rangeScan(25, 42);
    expect(slice).toHaveLength(18);
    for (let i = 0; i < slice.length; i++) {
      expect(slice[i]).toEqual({ key: 25 + i, value: `val-${25 + i}` });
    }
  });

  it('lolos fuzz oracle 3.000 operasi pada minDegree = 2 dan 4', () => {
    for (const degree of [2, 4]) {
      const rng = createRng(202616 + degree);
      const sut = new BPlusTree<number, number>((a, b) => a - b, degree);
      const oracle = new Map<number, number>();

      for (let step = 0; step < 3000; step++) {
        const key = Math.floor(rng() * 450);
        const op = rng();
        if (op < 0.55) {
          const val = Math.floor(rng() * 100_000);
          sut.put(key, val);
          oracle.set(key, val);
        } else if (op < 0.85) {
          expect(sut.remove(key)).toBe(oracle.delete(key));
        } else {
          expect(sut.get(key)).toBe(oracle.get(key));
        }
        if (step % 250 === 0) {
          sut.assertInvariants();
          expect(sut.length).toBe(oracle.size);
        }
      }
      sut.assertInvariants();
      const expected = Array.from(oracle.entries())
        .sort((a, b) => a[0] - b[0])
        .map(([key, value]) => ({ key, value }));
      expect(sut.rangeScan(0, 500)).toEqual(expected);
    }
  });
});
