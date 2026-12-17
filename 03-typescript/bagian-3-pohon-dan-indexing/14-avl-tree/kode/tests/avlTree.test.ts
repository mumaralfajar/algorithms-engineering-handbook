import { describe, expect, it } from 'vitest';
import { AvlTree } from '../src/avlTree.js';

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('AvlTree (LL, RR, LR, RL & Fibonacci Bound)', () => {
  it('empat rotasi menjaga keseimbangan dan tinggi = 2', () => {
    for (const seq of [
      [30, 20, 10],
      [10, 20, 30],
      [30, 10, 20],
      [10, 30, 20],
    ]) {
      const tree = new AvlTree<number, number>((a, b) => a - b);
      for (const k of seq) tree.insert(k, k);
      tree.assertInvariants();
      expect(tree.height).toBe(2);
    }
  });

  it('5.000 penyisipan berurutan memenuhi batas tinggi Fibonacci', () => {
    const n = 5000;
    const tree = new AvlTree<number, number>((a, b) => a - b);
    for (let i = 0; i < n; i++) tree.insert(i, i);
    tree.assertInvariants();
    expect(tree.height).toBeLessThanOrEqual(1.4404 * Math.log2(n + 2));
  });

  it('lolos fuzz oracle 3.000 operasi terhadap Map', () => {
    const rng = createRng(202614);
    const sut = new AvlTree<number, number>((a, b) => a - b);
    const oracle = new Map<number, number>();

    for (let step = 0; step < 3000; step++) {
      const key = Math.floor(rng() * 600);
      const op = rng();
      if (op < 0.55) {
        const val = Math.floor(rng() * 100_000);
        sut.insert(key, val);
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
  });
});
