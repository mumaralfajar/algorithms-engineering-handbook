import { describe, expect, it } from 'vitest';
import {
  blockedTranspose,
  naiveTranspose,
  ParticleSoA,
  prefixSumInto,
  sumColumnMajor,
  sumRowMajor,
  sumVelocityAoS,
  type Particle,
} from '../src/cacheLocality.js';

describe('Cache Locality & Constant Factor', () => {
  it('sumRowMajor dan sumColumnMajor menghasilkan jumlah yang identik', () => {
    const rows = 64;
    const cols = 97;
    const matrix = new Int32Array(rows * cols);
    for (let i = 0; i < matrix.length; i++) {
      matrix[i] = (i % 31) - 15;
    }

    expect(sumRowMajor(matrix, rows, cols)).toBe(sumColumnMajor(matrix, rows, cols));
  });

  it('blockedTranspose identik dengan naiveTranspose pada ukuran prima n = 97', () => {
    const n = 97;
    const src = new Int32Array(n * n);
    for (let i = 0; i < src.length; i++) {
      src[i] = i * 3 + 1;
    }
    const dstNaive = new Int32Array(n * n);
    const dstBlocked = new Int32Array(n * n);

    naiveTranspose(src, dstNaive, n);
    blockedTranspose(src, dstBlocked, n, 16);

    expect(dstBlocked).toEqual(dstNaive);
    // Verifikasi sifat involusi: transpose(transpose(A)) == A
    const roundTrip = new Int32Array(n * n);
    blockedTranspose(dstBlocked, roundTrip, n, 16);
    expect(roundTrip).toEqual(src);
  });

  it('ParticleSoA menghasilkan jumlah kecepatan identik dengan AoS', () => {
    const particles: Particle[] = Array.from({ length: 500 }, (_, i) => ({
      x: i,
      y: i * 2,
      vx: (i % 13) * 0.5,
      vy: (i % 7) * 1.25,
    }));
    const soa = new ParticleSoA(particles);

    expect(soa.sumVelocitySoA()).toBeCloseTo(sumVelocityAoS(particles), 10);
  });

  it('prefixSumInto memakai ulang workspace buffer dengan benar', () => {
    const input = new Int32Array([3, -1, 4, 2, -5]);
    const workspace = new Int32Array(10);
    prefixSumInto(input, workspace);
    expect(Array.from(workspace.subarray(0, 5))).toEqual([3, 2, 6, 8, 3]);

    expect(() => prefixSumInto(input, new Int32Array(2))).toThrow(RangeError);
  });
});
