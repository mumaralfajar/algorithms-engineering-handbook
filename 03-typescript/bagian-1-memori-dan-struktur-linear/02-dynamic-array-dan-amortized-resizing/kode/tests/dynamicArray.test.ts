import { describe, expect, it } from 'vitest';
import { DynamicArray } from '../src/dynamicArray.js';

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('DynamicArray & Amortized Analysis', () => {
  it('memenuhi batas total salinan resize <= 2n selama n operasi push', () => {
    const n = 4096;
    const arr = new DynamicArray<number>(1);
    for (let i = 0; i < n; i++) {
      arr.push(i);
    }
    arr.assertInvariants();
    expect(arr.length).toBe(n);
    expect(arr.copyCount).toBeLessThanOrEqual(2 * n);
  });

  it('tahan terhadap thrashing di sekitar batas kapasitas 2^k', () => {
    const arr = new DynamicArray<number>(4);
    for (let i = 0; i < 64; i++) {
      arr.push(i);
    }
    expect(arr.capacity).toBe(64);
    const copiesBefore = arr.copyCount;

    // Bergantian push dan pop di batas kapasitas penuh tidak memicu resize berulang
    for (let round = 0; round < 100; round++) {
      arr.push(999);
      arr.pop();
    }
    // Hanya 1 kali resize saat melewati 64 -> 128; pop ke 64 (> 128/4 = 32) tidak mengecilkan buffer
    expect(arr.capacity).toBe(128);
    expect(arr.copyCount - copiesBefore).toBe(64);
    arr.assertInvariants();
  });

  it('lolos fuzz differential oracle 5.000 operasi terhadap Array standar', () => {
    const rng = createRng(202602);
    const sut = new DynamicArray<number>(4);
    const oracle: number[] = [];

    for (let step = 0; step < 5000; step++) {
      const op = rng();
      if (op < 0.55 || oracle.length === 0) {
        const value = Math.floor(rng() * 100_000);
        sut.push(value);
        oracle.push(value);
      } else if (op < 0.8) {
        expect(sut.pop()).toBe(oracle.pop());
      } else {
        const idx = Math.floor(rng() * oracle.length);
        const nextVal = Math.floor(rng() * 100_000);
        expect(sut.get(idx)).toBe(oracle[idx]);
        sut.set(idx, nextVal);
        oracle[idx] = nextVal;
      }

      if (step % 250 === 0) {
        sut.assertInvariants();
        expect(sut.toArray()).toEqual(oracle);
      }
    }

    sut.assertInvariants();
    expect(sut.toArray()).toEqual(oracle);
  });

  it('melempar RangeError untuk indeks atau pop tidak valid', () => {
    const arr = new DynamicArray<number>();
    expect(() => arr.pop()).toThrow(RangeError);
    expect(() => arr.get(0)).toThrow(RangeError);
    expect(() => new DynamicArray<number>(0)).toThrow(RangeError);
  });
});
