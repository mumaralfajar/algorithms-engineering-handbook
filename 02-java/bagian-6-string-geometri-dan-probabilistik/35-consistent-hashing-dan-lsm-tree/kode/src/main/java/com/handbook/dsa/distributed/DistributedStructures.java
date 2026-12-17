package com.handbook.dsa.distributed;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.TreeMap;

public final class DistributedStructures {
    private DistributedStructures() {}

    static long hash64(String text) {
        byte[] bytes = text.getBytes(StandardCharsets.UTF_8);
        long h = 0xcbf29ce484222325L;
        for (byte b : bytes) {
            h ^= (b & 0xffL);
            h *= 0x100000001b3L;
        }
        h += 0x9E3779B97F4A7C15L;
        h = (h ^ (h >>> 30)) * 0xBF58476D1CE4E5B9L;
        h = (h ^ (h >>> 27)) * 0x94D049BB133111EBL;
        return h ^ (h >>> 31);
    }

    public static final class ConsistentHashRing {
        private record RingEntry(long hash, String node) {}

        private final int virtualNodes;
        private final Set<String> physicalNodes = new HashSet<>();
        private RingEntry[] ring = new RingEntry[0];

        public ConsistentHashRing(int virtualNodesPerPhysical) {
            if (virtualNodesPerPhysical <= 0) {
                throw new IllegalArgumentException("virtualNodesPerPhysical <= 0");
            }
            this.virtualNodes = virtualNodesPerPhysical;
        }

        public void addNode(String nodeId) {
            if (physicalNodes.add(nodeId)) {
                rebuildRing();
            }
        }

        public void removeNode(String nodeId) {
            if (physicalNodes.remove(nodeId)) {
                rebuildRing();
            }
        }

        public String getNode(String key) {
            if (ring.length == 0) {
                throw new IllegalStateException("Hash ring kosong.");
            }
            long h = hash64(key);
            int lo = 0;
            int hi = ring.length;
            while (lo < hi) {
                int mid = lo + ((hi - lo) >>> 1);
                if (Long.compareUnsigned(ring[mid].hash(), h) < 0) {
                    lo = mid + 1;
                } else {
                    hi = mid;
                }
            }
            int idx = (lo == ring.length) ? 0 : lo;
            return ring[idx].node();
        }

        private void rebuildRing() {
            List<RingEntry> list = new ArrayList<>(physicalNodes.size() * virtualNodes);
            for (String node : physicalNodes) {
                for (int v = 0; v < virtualNodes; v++) {
                    list.add(new RingEntry(hash64(node + "#vnode-" + v), node));
                }
            }
            list.sort((a, b) -> {
                int cmp = Long.compareUnsigned(a.hash(), b.hash());
                return cmp != 0 ? cmp : a.node().compareTo(b.node());
            });
            ring = list.toArray(RingEntry[]::new);
        }
    }

    private static final class SstBloomFilter {
        private final long[] bits;
        private final int bitCount;
        private final int hashCount;

        SstBloomFilter(int expectedItems, double fpr) {
            double ln2 = Math.log(2.0);
            int m = Math.max(64,
                    (int) Math.ceil(-Math.max(1, expectedItems) * Math.log(fpr) / (ln2 * ln2)));
            this.bitCount = m;
            this.hashCount = Math.max(1, (int) Math.round(((double) m / Math.max(1, expectedItems)) * ln2));
            this.bits = new long[(m + 63) / 64];
        }

        void add(String key) {
            long h1 = hash64(key);
            long h2 = hash64("s2:" + key) | 1L;
            for (int i = 0; i < hashCount; i++) {
                int bit = (int) Long.remainderUnsigned(h1 + (long) i * h2, bitCount);
                bits[bit >>> 6] |= 1L << (bit & 63);
            }
        }

        boolean mightContain(String key) {
            long h1 = hash64(key);
            long h2 = hash64("s2:" + key) | 1L;
            for (int i = 0; i < hashCount; i++) {
                int bit = (int) Long.remainderUnsigned(h1 + (long) i * h2, bitCount);
                if ((bits[bit >>> 6] & (1L << (bit & 63))) == 0L) return false;
            }
            return true;
        }
    }

    public static final class ImmutableSstRun {
        private final String[] keys;
        private final String[] values; // null elemen = tombstone
        private final SstBloomFilter bloom;

        ImmutableSstRun(List<Map.Entry<String, String>> sortedEntries) {
            int n = sortedEntries.size();
            this.keys = new String[n];
            this.values = new String[n];
            this.bloom = new SstBloomFilter(n, 0.01);
            for (int i = 0; i < n; i++) {
                keys[i] = sortedEntries.get(i).getKey();
                values[i] = sortedEntries.get(i).getValue();
                bloom.add(keys[i]);
            }
        }

        public boolean mayContain(String key) {
            return bloom.mightContain(key);
        }

        public Optional<String> getEntry(String key) {
            int idx = Arrays.binarySearch(keys, key);
            if (idx < 0) return Optional.empty();
            return Optional.ofNullable(values[idx]);
        }

        public boolean containsKey(String key) {
            return Arrays.binarySearch(keys, key) >= 0;
        }
    }

    public static final class MiniLsmWithBloom {
        private final TreeMap<String, String> memTable = new TreeMap<>();
        private final List<ImmutableSstRun> runs = new ArrayList<>();
        private final int flushThreshold;
        private int bloomFilterSkips;
        private int sstScans;

        public MiniLsmWithBloom(int flushThreshold) {
            if (flushThreshold < 2) throw new IllegalArgumentException("flushThreshold < 2");
            this.flushThreshold = flushThreshold;
        }

        public int runCount() { return runs.size(); }
        public int bloomFilterSkips() { return bloomFilterSkips; }
        public int sstScans() { return sstScans; }

        public void put(String key, String value) {
            memTable.put(key, value);
            if (memTable.size() >= flushThreshold) flush();
        }

        public void delete(String key) {
            memTable.put(key, null);
            if (memTable.size() >= flushThreshold) flush();
        }

        public void flush() {
            if (memTable.isEmpty()) return;
            runs.add(new ImmutableSstRun(new ArrayList<>(memTable.entrySet())));
            memTable.clear();
        }

        public Optional<String> get(String key) {
            if (memTable.containsKey(key)) {
                return Optional.ofNullable(memTable.get(key));
            }
            for (int i = runs.size() - 1; i >= 0; i--) {
                ImmutableSstRun run = runs.get(i);
                if (!run.mayContain(key)) {
                    bloomFilterSkips++;
                    continue;
                }
                sstScans++;
                if (run.containsKey(key)) {
                    return run.getEntry(key);
                }
            }
            return Optional.empty();
        }
    }
}
