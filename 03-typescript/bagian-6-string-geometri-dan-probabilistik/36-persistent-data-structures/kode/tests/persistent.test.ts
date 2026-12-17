import { describe, expect, it } from 'vitest';
import { PersistentSegmentTree, PersistentStack } from '../src/persistent.js';

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x1_0000_0000;
  };
}

describe('M36 Persistent & Immutable Data Structures', () => {
  it('differential oracle: PersistentSegmentTree versi bercabang cocok dengan snapshot penuh', () => {
    const rng = createRng(202636);
    const n = 32;
    const initial = Array.from({ length: n }, () => Math.floor(rng() * 100) - 50);

    const pst = new PersistentSegmentTree(initial);
    const snapshots: number[][] = [[...initial]];

    const updates = 150;
    for (let u = 0; u < updates; u++) {
      const baseVer = Math.floor(rng() * snapshots.length);
      const idx = Math.floor(rng() * n);
      const val = Math.floor(rng() * 201) - 100;

      const newVer = pst.update(baseVer, idx, val);
      const nextSnap = [...snapshots[baseVer]!];
      nextSnap[idx] = val;
      snapshots.push(nextSnap);
      expect(newVer).toBe(snapshots.length - 1);
    }

    expect(pst.totalNodes).toBeLessThanOrEqual(4 * n + updates * 7);

    for (let q = 0; q < 100; q++) {
      const ver = Math.floor(rng() * snapshots.length);
      const l = Math.floor(rng() * n);
      const r = l + Math.floor(rng() * (n - l));
      let expected = 0;
      for (let i = l; i <= r; i++) expected += snapshots[ver]![i]!;
      expect(pst.rangeSum(ver, l, r)).toBe(expected);
    }
  });

  it('PersistentStack berbagi referensi ekor antar-cabang undo/redo', () => {
    const v0 = PersistentStack.empty<string>();
    const v1 = v0.push('alpha');
    const v2 = v1.push('beta');

    const branchA = v2.push('gamma-A');
    const branchB = v2.push('gamma-B');

    expect(branchA.tail).toBe(v2);
    expect(branchB.tail).toBe(v2);
    expect(branchA.peek()).toBe('gamma-A');
    expect(branchB.peek()).toBe('gamma-B');
    expect(v2.peek()).toBe('beta');
    expect(v2.size).toBe(2);
    expect(branchA.pop().pop().peek()).toBe('alpha');
  });
});
