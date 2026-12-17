const FNV_OFFSET = 0xcbf29ce484222325n;
const FNV_PRIME = 0x100000001b3n;

export function splitMix64(x: bigint): bigint {
  let z = BigInt.asUintN(64, x + 0x9e3779b97f4a7c15n);
  z = BigInt.asUintN(64, (z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n);
  z = BigInt.asUintN(64, (z ^ (z >> 27n)) * 0x94d049bb133111ebn);
  return BigInt.asUintN(64, z ^ (z >> 31n));
}

export function hashPair64(key: string): [bigint, bigint] {
  let h1 = FNV_OFFSET;
  for (let i = 0; i < key.length; i++) {
    const code = key.charCodeAt(i);
    h1 = BigInt.asUintN(64, (h1 ^ BigInt(code & 0xff)) * FNV_PRIME);
    h1 = BigInt.asUintN(64, (h1 ^ BigInt((code >> 8) & 0xff)) * FNV_PRIME);
  }
  const h2 = splitMix64(h1 ^ 0x9e3779b97f4a7c15n) | 1n;
  return [h1, h2];
}

export class BloomFilter {
  public readonly bitCount: number;
  public readonly hashCount: number;
  private readonly bits: Uint32Array;

  public constructor(expectedItems: number, targetFalsePositiveRate: number) {
    if (expectedItems <= 0) throw new RangeError('expectedItems harus > 0');
    if (targetFalsePositiveRate <= 0 || targetFalsePositiveRate >= 1) {
      throw new RangeError('targetFalsePositiveRate harus di antara (0, 1)');
    }
    const ln2 = Math.LN2;
    const m = Math.max(
      64,
      Math.ceil((-expectedItems * Math.log(targetFalsePositiveRate)) / (ln2 * ln2))
    );
    const k = Math.max(1, Math.round((m / expectedItems) * ln2));
    this.bitCount = m;
    this.hashCount = k;
    this.bits = new Uint32Array(Math.ceil(m / 32));
  }

  public add(item: string): void {
    const [h1, h2] = hashPair64(item);
    const mod = BigInt(this.bitCount);
    for (let i = 0; i < this.hashCount; i++) {
      const bitIdx = Number(BigInt.asUintN(64, h1 + BigInt(i) * h2) % mod);
      const word = bitIdx >>> 5;
      this.bits[word] = this.bits[word]! | (1 << (bitIdx & 31));
    }
  }

  public mightContain(item: string): boolean {
    const [h1, h2] = hashPair64(item);
    const mod = BigInt(this.bitCount);
    for (let i = 0; i < this.hashCount; i++) {
      const bitIdx = Number(BigInt.asUintN(64, h1 + BigInt(i) * h2) % mod);
      const word = bitIdx >>> 5;
      if ((this.bits[word]! & (1 << (bitIdx & 31))) === 0) return false;
    }
    return true;
  }
}

export class CountMinSketch {
  public readonly width: number;
  public readonly depth: number;
  private readonly table: Float64Array;

  public constructor(epsilon: number, delta: number) {
    if (epsilon <= 0 || epsilon >= 1) throw new RangeError('epsilon');
    if (delta <= 0 || delta >= 1) throw new RangeError('delta');
    this.width = Math.ceil(Math.E / epsilon);
    this.depth = Math.ceil(Math.log(1 / delta));
    this.table = new Float64Array(this.width * this.depth);
  }

  public add(key: string, count = 1): void {
    if (count < 0) throw new RangeError('count harus >= 0');
    const [h1, h2] = hashPair64(key);
    const mod = BigInt(this.width);
    for (let row = 0; row < this.depth; row++) {
      const h = splitMix64(h1 + BigInt(row) * h2);
      const col = Number(h % mod);
      const idx = row * this.width + col;
      this.table[idx] = this.table[idx]! + count;
    }
  }

  public estimate(key: string): number {
    const [h1, h2] = hashPair64(key);
    const mod = BigInt(this.width);
    let min = Number.POSITIVE_INFINITY;
    for (let row = 0; row < this.depth; row++) {
      const h = splitMix64(h1 + BigInt(row) * h2);
      const col = Number(h % mod);
      const val = this.table[row * this.width + col]!;
      if (val < min) min = val;
    }
    return min;
  }
}

export class HyperLogLog {
  private readonly p: number;
  private readonly m: number;
  private readonly registers: Uint8Array;

  public constructor(precision = 12) {
    if (!Number.isInteger(precision) || precision < 4 || precision > 16) {
      throw new RangeError('precision harus di antara 4..16');
    }
    this.p = precision;
    this.m = 1 << precision;
    this.registers = new Uint8Array(this.m);
  }

  public add(item: string): void {
    const [h1] = hashPair64(item);
    const hash = splitMix64(h1);
    const shift = BigInt(64 - this.p);
    const idx = Number(hash >> shift);
    const remBits = 64 - this.p;
    const mask = (1n << BigInt(remBits)) - 1n;
    const w = hash & mask;

    let leadingZeros = 0;
    for (let b = remBits - 1; b >= 0; b--) {
      if (((w >> BigInt(b)) & 1n) === 0n) {
        leadingZeros++;
      } else {
        break;
      }
    }
    const rank = leadingZeros + 1;
    if (rank > this.registers[idx]!) {
      this.registers[idx] = rank;
    }
  }

  public estimateCardinality(): number {
    let alpha: number;
    if (this.m === 16) alpha = 0.673;
    else if (this.m === 32) alpha = 0.697;
    else if (this.m === 64) alpha = 0.709;
    else alpha = 0.7213 / (1 + 1.079 / this.m);

    let sum = 0;
    let zeros = 0;
    for (let i = 0; i < this.m; i++) {
      const r = this.registers[i]!;
      if (r === 0) zeros++;
      sum += Math.pow(2, -r);
    }

    const raw = (alpha * this.m * this.m) / sum;
    if (raw <= 2.5 * this.m && zeros > 0) {
      return this.m * Math.log(this.m / zeros);
    }
    return raw;
  }
}
