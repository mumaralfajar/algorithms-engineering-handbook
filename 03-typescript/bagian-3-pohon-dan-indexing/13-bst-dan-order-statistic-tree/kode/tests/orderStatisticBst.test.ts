import { describe, expect, it } from 'vitest';
import { OrderStatisticBst } from '../src/orderStatisticBst.js';

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('OrderStatisticBst (BST + Select/Rank)', () => {
  it('Hibbard deletion 3 kasus menjaga invariant dan successor/predecessor', () => {
    const tree = new OrderStatisticBst<number, string>((a, b) => a - b);
    for (const k of [20, 10, 30, 5, 15, 25, 40, 22]) {
      tree.insert(k, `v${k}`);
    }
    tree.assertInvariants();
    expect(tree.remove(5)).toBe(true);
    expect(tree.remove(25)).toBe(true);
    expect(tree.remove(20)).toBe(true);
    tree.assertInvariants();

    expect(tree.inOrderKeys()).toEqual([10, 15, 22, 30, 40]);
    expect(tree.successor(15)).toBe(22);
    expect(tree.predecessor(22)).toBe(15);
  });

  it('lolos fuzz oracle 2.000 operasi termasuk select dan rank', () => {
    const rng = createRng(202613);
    const sut = new OrderStatisticBst<number, number>((a, b) => a - b);
    const oracle = new Map<number, number>();

    for (let step = 0; step < 2000; step++) {
      const key = Math.floor(rng() * 300);
      const op = rng();
      if (op < 0.55) {
        const val = Math.floor(rng() * 10_000);
        sut.insert(key, val);
        oracle.set(key, val);
      } else if (op < 0.8) {
        expect(sut.remove(key)).toBe(oracle.delete(key));
      } else {
        expect(sut.get(key)).toBe(oracle.get(key));
      }

      if (step % 150 === 0) {
        sut.assertInvariants();
        const keys = Array.from(oracle.keys()).sort((a, b) => a - b);
        expect(sut.length).toBe(keys.length);
        for (let r = 0; r < keys.length; r += Math.max(1, Math.floor(keys.length / 7))) {
          expect(sut.select(r).key).toBe(keys[r]);
          expect(sut.rank(keys[r]!)).toBe(r);
        }
      }
    }

    sut.assertInvariants();
    expect(() => sut.select(-1)).toThrow(RangeError);
    expect(() => sut.select(sut.length)).toThrow(RangeError);
  });
});
