package com.handbook.dsa.randomized;

import java.math.BigInteger;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Algoritma probabilistik dan online:
 * 1. Miller-Rabin primality test (deterministik untuk seluruh long 64-bit)
 * 2. Ski Rental 2-competitive online strategy
 * 3. LRU Paging vs Belady's Optimal (clairvoyant) offline oracle
 */
public final class RandomizedOnlineAlgorithms {
    private static final long[] DETERMINISTIC_BASES_64 = {
            2L, 3L, 5L, 7L, 11L, 13L, 17L, 19L, 23L, 29L, 31L, 37L
    };

    private RandomizedOnlineAlgorithms() {}

    /**
     * Menguji keprimaan n (64-bit signed) menggunakan Miller-Rabin dengan 12 basis deterministik.
     */
    public static boolean isProbablePrimeMillerRabin(long n) {
        if (n < 2) {
            return false;
        }
        for (long p : DETERMINISTIC_BASES_64) {
            if (n == p) {
                return true;
            }
            if (n % p == 0) {
                return false;
            }
        }

        long d = n - 1;
        int s = Long.numberOfTrailingZeros(d);
        d >>>= s;

        BigInteger bigN = BigInteger.valueOf(n);
        BigInteger bigD = BigInteger.valueOf(d);
        BigInteger bigNMinusOne = bigN.subtract(BigInteger.ONE);

        for (long base : DETERMINISTIC_BASES_64) {
            if (base >= n) {
                break;
            }
            BigInteger x = BigInteger.valueOf(base).modPow(bigD, bigN);
            if (x.equals(BigInteger.ONE) || x.equals(bigNMinusOne)) {
                continue;
            }
            boolean witnessComposite = true;
            for (int r = 1; r < s; r++) {
                x = x.multiply(x).mod(bigN);
                if (x.equals(bigNMinusOne)) {
                    witnessComposite = false;
                    break;
                }
            }
            if (witnessComposite) {
                return false;
            }
        }
        return true;
    }

    /**
     * Strategi online deterministik Ski Rental: sewa selama (buyCost - 1) hari,
     * lalu beli pada hari ke-buyCost jika masih bermain ski.
     */
    public static int skiRentalOnlineCost(int buyCost, int actualSkiDays) {
        if (buyCost <= 0 || actualSkiDays < 0) {
            throw new IllegalArgumentException("buyCost harus > 0 dan actualSkiDays >= 0.");
        }
        if (actualSkiDays < buyCost) {
            return actualSkiDays;
        }
        return (buyCost - 1) + buyCost;
    }

    public static int skiRentalOptimalCost(int buyCost, int actualSkiDays) {
        if (buyCost <= 0 || actualSkiDays < 0) {
            throw new IllegalArgumentException("buyCost harus > 0 dan actualSkiDays >= 0.");
        }
        return Math.min(buyCost, actualSkiDays);
    }

    /**
     * Simulasi LRU Paging dengan kapasitas cacheSize.
     */
    public static int lruPagingMisses(int cacheSize, int[] requests) {
        if (cacheSize <= 0) {
            throw new IllegalArgumentException("cacheSize harus > 0.");
        }
        LinkedHashMap<Integer, Boolean> cache = new LinkedHashMap<>(cacheSize, 0.75f, true) {
            private static final long serialVersionUID = 1L;

            @Override
            protected boolean removeEldestEntry(Map.Entry<Integer, Boolean> eldest) {
                return size() > cacheSize;
            }
        };

        int misses = 0;
        for (int page : requests) {
            if (cache.get(page) == null) {
                misses++;
                cache.put(page, Boolean.TRUE);
            }
        }
        return misses;
    }

    /**
     * Oracle offline optimal Belady (evict halaman yang paling jauh dipakai lagi di masa depan).
     */
    public static int beladyOptimalMisses(int cacheSize, int[] requests) {
        if (cacheSize <= 0) {
            throw new IllegalArgumentException("cacheSize harus > 0.");
        }
        Map<Integer, Boolean> cache = new HashMap<>();
        int misses = 0;

        for (int i = 0; i < requests.length; i++) {
            int page = requests[i];
            if (cache.containsKey(page)) {
                continue;
            }
            misses++;
            if (cache.size() == cacheSize) {
                int evictCandidate = -1;
                int farthestNextUse = -1;
                for (int cachedPage : cache.keySet()) {
                    int nextUse = Integer.MAX_VALUE;
                    for (int j = i + 1; j < requests.length; j++) {
                        if (requests[j] == cachedPage) {
                            nextUse = j;
                            break;
                        }
                    }
                    if (nextUse > farthestNextUse) {
                        farthestNextUse = nextUse;
                        evictCandidate = cachedPage;
                    }
                }
                cache.remove(evictCandidate);
            }
            cache.put(page, Boolean.TRUE);
        }
        return misses;
    }
}
