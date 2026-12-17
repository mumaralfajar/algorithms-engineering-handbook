import { describe, expect, it } from 'vitest';
import { CircularDeque } from '../src/circularDeque.js';
import {
  largestRectangleInHistogram,
  nextGreaterElements,
  slidingWindowMaximum,
} from '../src/monotonicAlgorithms.js';

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('CircularDeque & Monotonic Stack/Deque', () => {
  it('CircularDeque lolos fuzz differential oracle 4.000 operasi', () => {
    const rng = createRng(202604);
    const deque = new CircularDeque<number>(4);
    const oracle: number[] = [];

    for (let step = 0; step < 4000; step++) {
      const op = rng();
      if (op < 0.3 || oracle.length === 0) {
        const v = Math.floor(rng() * 10_000);
        deque.pushBack(v);
        oracle.push(v);
      } else if (op < 0.6) {
        const v = Math.floor(rng() * 10_000);
        deque.pushFront(v);
        oracle.unshift(v);
      } else if (op < 0.8) {
        expect(deque.popFront()).toBe(oracle.shift());
      } else {
        expect(deque.popBack()).toBe(oracle.pop());
      }

      if (step % 200 === 0) {
        deque.assertInvariants();
        expect(deque.toArray()).toEqual(oracle);
      }
    }

    deque.assertInvariants();
    expect(deque.toArray()).toEqual(oracle);
  });

  it('algoritma monotonik cocok dengan brute-force oracle pada input acak', () => {
    const rng = createRng(404);
    for (let trial = 0; trial < 30; trial++) {
      const n = 1 + Math.floor(rng() * 40);
      const arr = Array.from({ length: n }, () => Math.floor(rng() * 50));

      // Oracle Next Greater Element
      const expectedNge = arr.map((v, i) => {
        for (let j = i + 1; j < arr.length; j++) {
          if (arr[j]! > v) return arr[j]!;
        }
        return -1;
      });
      expect(nextGreaterElements(arr)).toEqual(expectedNge);

      // Oracle Sliding Window Maximum
      const k = 1 + Math.floor(rng() * n);
      const expectedWin: number[] = [];
      for (let i = 0; i <= n - k; i++) {
        let mx = -Infinity;
        for (let j = i; j < i + k; j++) {
          if (arr[j]! > mx) mx = arr[j]!;
        }
        expectedWin.push(mx);
      }
      expect(slidingWindowMaximum(arr, k)).toEqual(expectedWin);

      // Oracle Largest Rectangle in Histogram
      let expectedArea = 0;
      for (let i = 0; i < n; i++) {
        let minH = arr[i]!;
        for (let j = i; j < n; j++) {
          if (arr[j]! < minH) minH = arr[j]!;
          const area = minH * (j - i + 1);
          if (area > expectedArea) expectedArea = area;
        }
      }
      expect(largestRectangleInHistogram(arr)).toBe(expectedArea);
    }
  });
});
