package com.handbook.dsa.randomized;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class RandomizedOnlineAlgorithmsTest {

    @Test
    void millerRabinMatchesTrialDivisionAndHandlesCarmichaelNumbers() {
        for (int n = 0; n <= 2000; n++) {
            assertEquals(isPrimeTrial(n), RandomizedOnlineAlgorithms.isProbablePrimeMillerRabin(n),
                    "Mismatch at n=" + n);
        }

        // Bilangan Carmichael (pseudoprime terhadap Fermat, harus ditolak Miller-Rabin)
        long[] carmichael = {561L, 1105L, 1729L, 2465L, 2821L, 6601L, 8911L};
        for (long c : carmichael) {
            assertFalse(RandomizedOnlineAlgorithms.isProbablePrimeMillerRabin(c));
        }

        // Bilangan prima besar 32-bit dan 64-bit
        assertTrue(RandomizedOnlineAlgorithms.isProbablePrimeMillerRabin(1_000_000_007L));
        assertTrue(RandomizedOnlineAlgorithms.isProbablePrimeMillerRabin(2_147_483_647L));
        assertTrue(RandomizedOnlineAlgorithms.isProbablePrimeMillerRabin(2_305_843_009_213_693_951L));
    }

    @Test
    void skiRentalOnlineStrategyMaintainsTwoCompetitiveBound() {
        int buyCost = 10;
        for (int days = 1; days <= 30; days++) {
            int online = RandomizedOnlineAlgorithms.skiRentalOnlineCost(buyCost, days);
            int opt = RandomizedOnlineAlgorithms.skiRentalOptimalCost(buyCost, days);
            assertTrue(online <= 2 * opt);
        }
    }

    @Test
    void lruPagingSatisfiesKCompetitiveBoundAgainstBelady() {
        int cacheSize = 3;
        int[] requests = {1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5, 1, 3, 2, 4};
        int lru = RandomizedOnlineAlgorithms.lruPagingMisses(cacheSize, requests);
        int opt = RandomizedOnlineAlgorithms.beladyOptimalMisses(cacheSize, requests);
        assertTrue(lru >= opt);
        assertTrue(lru <= cacheSize * opt);
    }

    private static boolean isPrimeTrial(long n) {
        if (n < 2) return false;
        for (long d = 2; d * d <= n; d++) {
            if (n % d == 0) return false;
        }
        return true;
    }
}
