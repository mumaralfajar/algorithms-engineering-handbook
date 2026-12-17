package com.handbook.dsa.persistent;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import org.junit.jupiter.api.Test;

final class PersistentStructuresTest {
    @Test
    void differentialOraclePersistentSegmentTreeBranchingVersions() {
        Random rng = new Random(202636L);
        int n = 32;
        long[] initial = new long[n];
        for (int i = 0; i < n; i++) initial[i] = rng.nextInt(-50, 50);

        var pst = new PersistentStructures.PersistentSegmentTree(initial);
        List<long[]> snapshots = new ArrayList<>();
        snapshots.add(initial.clone());

        int updates = 150;
        for (int u = 0; u < updates; u++) {
            int baseVer = rng.nextInt(snapshots.size());
            int idx = rng.nextInt(n);
            long val = rng.nextInt(-100, 101);

            int newVer = pst.update(baseVer, idx, val);
            long[] nextSnap = snapshots.get(baseVer).clone();
            nextSnap[idx] = val;
            snapshots.add(nextSnap);
            assertEquals(snapshots.size() - 1, newVer);
        }

        assertTrue(pst.totalNodes() <= 4 * n + updates * 7);

        for (int q = 0; q < 100; q++) {
            int ver = rng.nextInt(snapshots.size());
            int l = rng.nextInt(n);
            int r = l + rng.nextInt(n - l);
            long expected = 0;
            for (int i = l; i <= r; i++) expected += snapshots.get(ver)[i];
            assertEquals(expected, pst.rangeSum(ver, l, r));
        }
    }

    @Test
    void persistentStackSharesStructureAcrossBranches() {
        var v0 = PersistentStructures.PersistentStack.<String>empty();
        var v1 = v0.push("alpha");
        var v2 = v1.push("beta");

        var branchA = v2.push("gamma-A");
        var branchB = v2.push("gamma-B");

        assertSame(v2, branchA.tail());
        assertSame(v2, branchB.tail());
        assertEquals("gamma-A", branchA.peek());
        assertEquals("gamma-B", branchB.peek());
        assertEquals("beta", v2.peek());
        assertEquals(2, v2.size());
        assertEquals("alpha", branchA.pop().pop().peek());
    }
}
