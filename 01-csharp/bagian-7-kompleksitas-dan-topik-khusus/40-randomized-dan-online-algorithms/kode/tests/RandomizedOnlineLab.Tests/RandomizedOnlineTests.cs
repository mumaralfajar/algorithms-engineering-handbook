using RandomizedOnlineLab;
using Xunit;

namespace RandomizedOnlineLab.Tests;

public sealed class RandomizedOnlineTests
{
    private static bool TrialDivisionPrime(ulong n)
    {
        if (n < 2) return false;
        for (ulong d = 2; d * d <= n; d++)
        {
            if (n % d == 0) return false;
        }
        return true;
    }

    [Fact]
    public void DifferentialOracle_MillerRabinMatchesTrialDivisionAndRejectsCarmichael()
    {
        for (ulong n = 0; n <= 10_000; n++)
        {
            Assert.Equal(TrialDivisionPrime(n), RandomizedOnlineAlgorithms.IsProbablePrimeMillerRabin(n));
        }

        ulong[] carmichael = [561, 1105, 1729, 2465, 2821, 6601, 8911];
        foreach (ulong c in carmichael)
        {
            Assert.False(RandomizedOnlineAlgorithms.IsProbablePrimeMillerRabin(c));
        }

        // Mersenne prime 2^61 - 1
        Assert.True(RandomizedOnlineAlgorithms.IsProbablePrimeMillerRabin(2_305_843_009_213_693_951UL));
    }

    [Fact]
    public void OnlineAlgorithms_SkiRentalIs2CompetitiveAndBeladyBeatsLru()
    {
        const int buyCost = 10;
        for (int days = 1; days <= 30; days++)
        {
            int online = RandomizedOnlineAlgorithms.SkiRentalOnlineCost(buyCost, days);
            int offlineOpt = Math.Min(buyCost, days);
            Assert.True(online <= 2 * offlineOpt);
        }

        // Pola siklis k + 1 halaman pada cache ukuran k (kasus terburuk LRU)
        int[] requests = [1, 2, 3, 4, 1, 2, 3, 4, 1, 2, 3, 4];
        int lru = RandomizedOnlineAlgorithms.LruPagingMisses(3, requests);
        int opt = RandomizedOnlineAlgorithms.BeladyOptimalMisses(3, requests);
        Assert.Equal(12, lru);
        Assert.True(opt < lru);
    }
}
