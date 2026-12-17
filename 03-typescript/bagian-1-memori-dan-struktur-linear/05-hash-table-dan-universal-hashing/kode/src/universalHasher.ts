/**
 * Keluarga fungsi hash universal Carter-Wegman:
 * h_{a,b}(x) = ((a * x + b) mod p) mod m, dengan prima Mersenne p = 2^31 - 1.
 * Memakai BigInt agar perkalian 31-bit x 31-bit tidak melampaui batas presisi 53-bit IEEE-754.
 */
export class UniversalHasher {
  private static readonly PRIME = 2_147_483_647n; // 2^31 - 1
  private readonly a: bigint;
  private readonly b: bigint;

  public constructor(a = 1_103_515_245, b = 12_345) {
    const aNorm = BigInt(Math.trunc(a)) % UniversalHasher.PRIME;
    this.a = aNorm <= 0n ? 1n : aNorm;
    const bNorm = BigInt(Math.trunc(b)) % UniversalHasher.PRIME;
    this.b = bNorm < 0n ? bNorm + UniversalHasher.PRIME : bNorm;
  }

  public hash(key: number, bucketCount: number): number {
    if (!Number.isInteger(bucketCount) || bucketCount <= 0) {
      throw new RangeError('bucketCount harus bilangan bulat positif');
    }
    const x = BigInt(key >>> 0);
    const mixed = (this.a * x + this.b) % UniversalHasher.PRIME;
    return Number(mixed % BigInt(bucketCount));
  }
}
