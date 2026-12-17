package com.handbook.dsa.distributed;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.Test;

final class DistributedStructuresTest {
    @Test
    void consistentHashRingBalancesLoadAndMinimizesMovement() {
        var ring = new DistributedStructures.ConsistentHashRing(128);
        ring.addNode("node-a");
        ring.addNode("node-b");
        ring.addNode("node-c");
        ring.addNode("node-d");

        int totalKeys = 10_000;
        String[] before = new String[totalKeys];
        Map<String, Integer> counts = new HashMap<>();
        for (int i = 0; i < totalKeys; i++) {
            String owner = ring.getNode("key:" + i);
            before[i] = owner;
            counts.merge(owner, 1, Integer::sum);
        }
        for (int c : counts.values()) {
            assertTrue(c >= 1500 && c <= 3500, "Skewed count: " + c);
        }

        ring.addNode("node-e");
        int moved = 0;
        for (int i = 0; i < totalKeys; i++) {
            if (!ring.getNode("key:" + i).equals(before[i])) moved++;
        }
        assertTrue(moved >= 1000 && moved <= 3200, "Unexpected movement: " + moved);
    }

    @Test
    void miniLsmWithBloomHandlesUpdatesTombstonesAndSkipsAbsent() {
        var lsm = new DistributedStructures.MiniLsmWithBloom(10);
        for (int i = 0; i < 45; i++) {
            lsm.put(String.format("k:%03d", i), "v1:" + i);
        }
        lsm.put("k:005", "v2:5");
        lsm.delete("k:010");
        lsm.flush();

        assertTrue(lsm.runCount() >= 4);
        assertEquals(Optional.of("v2:5"), lsm.get("k:005"));
        assertEquals(Optional.empty(), lsm.get("k:010"));

        for (int i = 0; i < 200; i++) {
            assertEquals(Optional.empty(), lsm.get("missing:" + i));
        }
        assertTrue(lsm.bloomFilterSkips() > lsm.sstScans() * 5);
    }
}
