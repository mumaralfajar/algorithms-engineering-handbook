import { describe, expect, it } from 'vitest';
import { RedBlackTree } from '../src/redBlackTree.js';

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('RedBlackTree (5 Properti CLRS)', () => {
  it('4.000 penyisipan berurutan memenuhi batas tinggi 2*log2(n+1)', () => {
    const n = 4000;
    const tree = new RedBlackTree<number, number>((a, b) => a - b);
    for (let i = 0; i < n; i++) tree.insert(i, i * 2);
    tree.assertInvariants();
    expect(tree.height).toBeLessThanOrEqual(2 * Math.log2(n + 1));
    expect(tree.blackHeight).toBeGreaterThanOrEqual(1);
  });

  it('lolos fuzz oracle 4.000 operasi terhadap Map dengan verifikasi 5 properti', () => {
    const rng = createRng(202615);
    const sut = new RedBlackTree<number, number>((a, b) => a - b);
    const oracle = new Map<number, number>();

    for (let step = 0; step < 4000; step++) {
      const key = Math.floor(rng() * 500);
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
      if (step % 100 === 0) {
        sut.assertInvariants();
        expect(sut.length).toBe(oracle.size);
      }
    }
    sut.assertInvariants();
    for (const [k, v] of oracle) {
      expect(sut.get(k)).toBe(v);
    }
  });
});
