using HashTableLab;
using Xunit;

namespace HashTableLab.Tests;

public class HashTableTests
{
    [Fact]
    public void ChainingAndRobinHood_RandomFuzz_ShouldMatchDictionaryOracle()
    {
        var rng = new Random(205);
        var chaining = new ChainingHashTable<int>();
        var robin = new RobinHoodHashTable<int>();
        var oracle = new Dictionary<int, int>();

        for (int step = 0; step < 4_000; step++)
        {
            int key = rng.Next(-500, 500);
            int op = rng.Next(100);
            if (op < 55)
            {
                int val = rng.Next(10_000);
                chaining.Put(key, val);
                robin.Put(key, val);
                oracle[key] = val;
            }
            else if (op < 80)
            {
                bool e = oracle.Remove(key);
                Assert.Equal(e, chaining.Remove(key));
                Assert.Equal(e, robin.Remove(key));
            }
            else
            {
                bool eHit = oracle.TryGetValue(key, out int eVal);
                Assert.Equal(eHit, chaining.TryGet(key, out int cVal));
                Assert.Equal(eHit, robin.TryGet(key, out int rVal));
                if (eHit)
                {
                    Assert.Equal(eVal, cVal);
                    Assert.Equal(eVal, rVal);
                }
            }

            if (step % 50 == 0)
            {
                chaining.AssertInvariants();
                robin.AssertInvariants();
            }
        }

        chaining.AssertInvariants();
        robin.AssertInvariants();
        Assert.Equal(oracle.Count, chaining.Count);
        Assert.Equal(oracle.Count, robin.Count);
    }

    [Fact]
    public void RobinHood_MaxProbeDistance_ShouldStayBoundedAtLoadFactor075()
    {
        var robin = new RobinHoodHashTable<int>(initialCapacity: 16);
        for (int i = 0; i < 6_000; i++)
        {
            robin.Put(i * 37, i);
        }
        robin.AssertInvariants();
        // Robin Hood pada alpha <= 0.75 menjaga max DIB sangat rendah (umumnya < 20 untuk n=6000)
        Assert.True(robin.MaxProbeDistance() < 32,
            $"MaxProbeDistance {robin.MaxProbeDistance()} melebihi batas wajar.");
    }
}
