package com.handbook.routing;

import org.junit.jupiter.api.Test;
import java.util.Random;
import static org.junit.jupiter.api.Assertions.*;

final class RoutingEngineM3Test {
    @Test
    void timeWindowDpMatchesPermutationOracleAndDetectsInfeasible() {
        var rng = new Random(20260403L);
        int n = 6;
        long[][] travel = new long[n][n];
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++)
                travel[i][j] = i == j ? 0 : 3 + rng.nextInt(15);

        long[] earliest = {0, 5, 10, 0, 20, 15};
        long[] latest = {0, 100, 120, 150, 180, 200};
        long[] service = {0, 2, 3, 1, 2, 4};

        int[] perm = {1, 2, 3, 4, 5};
        long bestOracle = minFeasibleTimeWindow(perm, 0, travel, earliest, latest, service);
        var plan = RoutingEngineM3.planTimeWindowRoute(travel, earliest, latest, service);
        assertTrue(plan.feasible());
        assertEquals(bestOracle, plan.finishTime());
        assertEquals(0, plan.order().get(0));
        assertEquals(0, plan.order().get(plan.order().size() - 1));

        // Kasus infeasible: deadline stop 1 lebih kecil dari travel[0][1]
        long[] tightLatest = latest.clone();
        tightLatest[1] = travel[0][1] - 1;
        assertFalse(RoutingEngineM3.planTimeWindowRoute(travel, earliest, tightLatest, service).feasible());
    }

    @Test
    void branchAndBoundRouterMatchesExactTspWithPruning() {
        var rng = new Random(20260404L);
        int n = 7;
        long[][] dist = new long[n][n];
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++)
                dist[i][j] = i == j ? 0 : 5 + rng.nextInt(70);

        int[] perm = {1, 2, 3, 4, 5, 6};
        long oracle = minTourCost(perm, 0, dist);
        var res = RoutingEngineM3.optimizeMultiStopTour(dist);
        assertEquals(oracle, res.bestCost());
        assertTrue(res.visitedNodes() < 720);
    }

    private static long minFeasibleTimeWindow(
            int[] perm, int idx, long[][] travel, long[] earliest, long[] latest, long[] service) {
        if (idx == perm.length) {
            long t = earliest[0] + service[0];
            int prev = 0;
            for (int v : perm) {
                t = Math.max(t + travel[prev][v], earliest[v]);
                if (t > latest[v]) return Long.MAX_VALUE;
                t += service[v];
                prev = v;
            }
            return t + travel[prev][0];
        }
        long best = Long.MAX_VALUE;
        for (int i = idx; i < perm.length; i++) {
            int tmp = perm[idx]; perm[idx] = perm[i]; perm[i] = tmp;
            best = Math.min(best, minFeasibleTimeWindow(perm, idx + 1, travel, earliest, latest, service));
            tmp = perm[idx]; perm[idx] = perm[i]; perm[i] = tmp;
        }
        return best;
    }

    private static long minTourCost(int[] perm, int idx, long[][] dist) {
        if (idx == perm.length) {
            long c = dist[0][perm[0]];
            for (int i = 0; i + 1 < perm.length; i++) c += dist[perm[i]][perm[i + 1]];
            return c + dist[perm[perm.length - 1]][0];
        }
        long best = Long.MAX_VALUE;
        for (int i = idx; i < perm.length; i++) {
            int tmp = perm[idx]; perm[idx] = perm[i]; perm[i] = tmp;
            best = Math.min(best, minTourCost(perm, idx + 1, dist));
            tmp = perm[idx]; perm[idx] = perm[i]; perm[i] = tmp;
        }
        return best;
    }
}
