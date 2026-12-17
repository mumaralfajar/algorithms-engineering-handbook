import { describe, expect, it } from 'vitest';
import { heapSort } from '../src/binaryHeap.js';
import { DAryMinHeap } from '../src/dAryHeap.js';
import { IndexedMinHeap } from '../src/indexedMinHeap.js';

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('Heapsort, d-ary Heap & IndexedMinHeap', () => {
  it('heapSort mengurutkan array acak dan batas dengan benar', () => {
    const rng = createRng(202609);
    const arr = Array.from({ length: 800 }, () => Math.floor(rng() * 5000) - 2500);
    const expected = [...arr].sort((a, b) => a - b);
    heapSort(arr);
    expect(arr).toEqual(expected);

    const empty: number[] = [];
    heapSort(empty);
    expect(empty).toEqual([]);
  });

  it('DAryMinHeap (d = 2, 4, 8) lolos fuzz oracle 3.000 operasi', () => {
    for (const d of [2, 4, 8]) {
      const rng = createRng(900 + d);
      const heap = new DAryMinHeap<number>(d, (a, b) => a - b);
      const oracle: number[] = [];

      for (let step = 0; step < 3000; step++) {
        if (rng() < 0.6 || oracle.length === 0) {
          const val = Math.floor(rng() * 10_000);
          heap.push(val);
          oracle.push(val);
        } else {
          oracle.sort((a, b) => a - b);
          const expected = oracle.shift()!;
          expect(heap.pop()).toBe(expected);
        }
        if (step % 300 === 0) {
          heap.assertInvariants();
          expect(heap.length).toBe(oracle.length);
        }
      }
      heap.assertInvariants();
    }
  });

  it('IndexedMinHeap lolos fuzz oracle pushOrDecrease & popMin', () => {
    const rng = createRng(2026099);
    const maxIds = 120;
    const heap = new IndexedMinHeap(maxIds);
    const oracle = new Map<number, number>();

    for (let step = 0; step < 3000; step++) {
      if (rng() < 0.7 || oracle.size === 0) {
        const id = Math.floor(rng() * maxIds);
        const key = Math.floor(rng() * 50_000);
        heap.pushOrDecrease(id, key);
        const prev = oracle.get(id);
        if (prev === undefined || key < prev) {
          oracle.set(id, key);
        }
      } else {
        let minId = -1;
        let minKey = Infinity;
        for (const [id, k] of oracle) {
          if (k < minKey) {
            minKey = k;
            minId = id;
          }
        }
        const popped = heap.popMin();
        expect(popped.key).toBe(minKey);
        expect(oracle.get(popped.id)).toBe(minKey);
        oracle.delete(popped.id);
        void minId;
      }

      if (step % 250 === 0) {
        heap.assertInvariants();
        expect(heap.length).toBe(oracle.size);
      }
    }
    heap.assertInvariants();
  });
});
