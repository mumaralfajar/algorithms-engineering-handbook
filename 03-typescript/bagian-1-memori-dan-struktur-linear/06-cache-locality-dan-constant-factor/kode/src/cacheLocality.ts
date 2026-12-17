export interface Particle {
  readonly x: number;
  readonly y: number;
  readonly vx: number;
  readonly vy: number;
}

/**
 * Representasi Structure of Arrays (SoA) berbasis Float64Array
 * untuk memaksimalkan spatial locality ketika hanya sebagian komponen dibaca.
 */
export class ParticleSoA {
  public readonly x: Float64Array;
  public readonly y: Float64Array;
  public readonly vx: Float64Array;
  public readonly vy: Float64Array;
  public readonly length: number;

  public constructor(particles: readonly Particle[]) {
    this.length = particles.length;
    this.x = new Float64Array(this.length);
    this.y = new Float64Array(this.length);
    this.vx = new Float64Array(this.length);
    this.vy = new Float64Array(this.length);
    for (let i = 0; i < this.length; i++) {
      const p = particles[i]!;
      this.x[i] = p.x;
      this.y[i] = p.y;
      this.vx[i] = p.vx;
      this.vy[i] = p.vy;
    }
  }

  public sumVelocitySoA(): number {
    let total = 0;
    for (let i = 0; i < this.length; i++) {
      total += this.vx[i]! + this.vy[i]!;
    }
    return total;
  }
}

export function sumVelocityAoS(particles: readonly Particle[]): number {
  let total = 0;
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i]!;
    total += p.vx + p.vy;
  }
  return total;
}

export function sumRowMajor(matrix: Int32Array, rows: number, cols: number): number {
  let sum = 0;
  for (let r = 0; r < rows; r++) {
    const rowOffset = r * cols;
    for (let c = 0; c < cols; c++) {
      sum += matrix[rowOffset + c]!;
    }
  }
  return sum;
}

export function sumColumnMajor(matrix: Int32Array, rows: number, cols: number): number {
  let sum = 0;
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      sum += matrix[r * cols + c]!;
    }
  }
  return sum;
}

export function naiveTranspose(src: Int32Array, dst: Int32Array, n: number): void {
  for (let r = 0; r < n; r++) {
    const rowOffset = r * n;
    for (let c = 0; c < n; c++) {
      dst[c * n + r] = src[rowOffset + c]!;
    }
  }
}

export function blockedTranspose(
  src: Int32Array,
  dst: Int32Array,
  n: number,
  blockSize = 16
): void {
  for (let r0 = 0; r0 < n; r0 += blockSize) {
    const rMax = Math.min(r0 + blockSize, n);
    for (let c0 = 0; c0 < n; c0 += blockSize) {
      const cMax = Math.min(c0 + blockSize, n);
      for (let r = r0; r < rMax; r++) {
        const rowOffset = r * n;
        for (let c = c0; c < cMax; c++) {
          dst[c * n + r] = src[rowOffset + c]!;
        }
      }
    }
  }
}

/**
 * Menghitung prefix sum ke buffer out yang dapat dipakai ulang
 * agar zero-allocation di hot loop (menghindari GC pressure).
 */
export function prefixSumInto(input: Int32Array, out: Int32Array): void {
  if (out.length < input.length) {
    throw new RangeError('Buffer output lebih kecil dari input');
  }
  let acc = 0;
  for (let i = 0; i < input.length; i++) {
    acc += input[i]!;
    out[i] = acc;
  }
}
