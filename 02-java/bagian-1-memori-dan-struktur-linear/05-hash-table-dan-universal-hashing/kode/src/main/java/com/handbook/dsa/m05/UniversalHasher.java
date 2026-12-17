package com.handbook.dsa.m05;

import java.util.Random;

/**
 * Carter-Wegman Universal Hash untuk kunci int32 penuh tanpa overflow 64-bit:
 * membagi int32 menjadi dua bagian 16-bit lalu memodulo prima Mersenne P = 2^31 - 1.
 */
public final class UniversalHasher {
    private static final long MERSENNE_31 = (1L << 31) - 1;
    private final long a1;
    private final long a2;
    private final long b;

    public UniversalHasher(long seed) {
        Random rng = new Random(seed);
        this.a1 = 1L + Math.floorMod(rng.nextLong(), MERSENNE_31 - 1);
        this.a2 = 1L + Math.floorMod(rng.nextLong(), MERSENNE_31 - 1);
        this.b = Math.floorMod(rng.nextLong(), MERSENNE_31);
    }

    public int hashInt(int key, int bucketCount) {
        long u = Integer.toUnsignedLong(key);
        long lo = u & 0xFFFFL;
        long hi = (u >>> 16) & 0xFFFFL;
        long modP = (a1 * lo + a2 * hi + b) % MERSENNE_31;
        return (int) (modP % bucketCount);
    }
}
