import { describe, expect, it } from 'vitest';
import {
  divideAndConquerMergeSort,
  SharedAtomicTreiberStack,
} from '../src/parallelLockFree.js';

describe('ParallelAndLockFree', () => {
  it('divideAndConquerMergeSort mengurutkan array besar dan Span < Work', () => {
    const n = 20_000;
    const data = new Int32Array(n);
    for (let i = 0; i < n; i++) {
      data[i] = ((i * 7919) % 10_000) - 5_000;
    }
    const expected = Int32Array.from(data).sort((a, b) => a - b);

    const stats = divideAndConquerMergeSort(data, 64);
    expect(data).toEqual(expected);
    expect(stats.spanOps).toBeLessThan(stats.workOps);
  });

  it('SharedAtomicTreiberStack mempertahankan LIFO dan ABA version tag di SharedArrayBuffer', () => {
    const stack = new SharedAtomicTreiberStack(16);
    expect(stack.isEmpty()).toBe(true);
    expect(stack.pop()).toBeUndefined();

    expect(stack.push(10)).toBe(true);
    expect(stack.push(20)).toBe(true);
    expect(stack.push(30)).toBe(true);
    expect(stack.isEmpty()).toBe(false);
    expect(stack.headVersionTag()).toBe(3);

    expect(stack.pop()).toBe(30);
    expect(stack.pop()).toBe(20);
    expect(stack.pop()).toBe(10);
    expect(stack.pop()).toBeUndefined();
    expect(stack.isEmpty()).toBe(true);
    expect(stack.headVersionTag()).toBe(6);
  });
});
