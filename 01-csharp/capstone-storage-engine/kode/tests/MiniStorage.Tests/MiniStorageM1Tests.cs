using System.Text;
using MiniStorage;
using Xunit;

namespace MiniStorage.Tests;

public class MiniStorageM1Tests
{
    [Fact]
    public void LruBufferPool_RandomFuzz_ShouldPreserveO1InvariantsAndOrder()
    {
        var rng = new Random(777);
        var lru = new LruBufferPool<int, string>(capacity: 16);

        for (int step = 0; step < 3_000; step++)
        {
            int key = rng.Next(40);
            int op = rng.Next(100);
            if (op < 55)
            {
                lru.Put(key, $"v{step}");
            }
            else if (op < 85)
            {
                lru.TryGet(key, out _);
            }
            else
            {
                lru.Remove(key);
            }
            lru.AssertInvariants();
        }
    }

    [Fact]
    public void LruBufferPool_ShouldEvictLeastRecentlyUsed()
    {
        var lru = new LruBufferPool<string, int>(2);
        lru.Put("A", 1);
        lru.Put("B", 2);
        Assert.True(lru.TryGet("A", out _)); // A menjadi paling baru; B menjadi LRU
        lru.Put("C", 3); // mengevict B

        Assert.False(lru.TryGet("B", out _));
        Assert.True(lru.TryGet("A", out _));
        Assert.True(lru.TryGet("C", out _));
    }

    [Fact]
    public void WriteAheadLog_ShouldRecoverValidRecordsAndTruncateTornWrite()
    {
        string tempDir = Path.Combine(Path.GetTempPath(), $"ministorage-{Guid.NewGuid():N}");
        Directory.CreateDirectory(tempDir);
        string walPath = Path.Combine(tempDir, "engine.wal");

        try
        {
            using (var engine = new MiniStorageEngineM1(walPath, cacheCapacity: 4))
            {
                engine.Put("user:1", Encoding.UTF8.GetBytes("Alice"));
                engine.Put("user:2", Encoding.UTF8.GetBytes("Bob"));
                engine.Delete("user:1");
                engine.Put("user:3", Encoding.UTF8.GetBytes("Citra"));
            }

            // Simulasikan torn write (potongan byte sampah di ekor file WAL)
            using (var fs = new FileStream(walPath, FileMode.Append, FileAccess.Write))
            {
                fs.Write(new byte[] { 0x10, 0x00, 0x00, 0x00, 0xDE, 0xAD, 0xBE });
            }

            using (var recovered = new MiniStorageEngineM1(walPath, cacheCapacity: 4))
            {
                Assert.False(recovered.TryGet("user:1", out _));
                Assert.True(recovered.TryGet("user:2", out var bob));
                Assert.Equal("Bob", Encoding.UTF8.GetString(bob));
                Assert.True(recovered.TryGet("user:3", out var citra));
                Assert.Equal("Citra", Encoding.UTF8.GetString(citra));
                recovered.AssertInvariants();
            }
        }
        finally
        {
            Directory.Delete(tempDir, recursive: true);
        }
    }
}
