package com.handbook.dsa.directed;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.Random;
import java.util.stream.Collectors;
import org.junit.jupiter.api.Test;

final class DirectedGraphAlgorithmsTest {
    @Test
    void kahnTopologicalSortValidatesDagAndRejectsCycle() {
        List<DirectedGraphAlgorithms.Edge> dag = List.of(
                new DirectedGraphAlgorithms.Edge(0, 1),
                new DirectedGraphAlgorithms.Edge(0, 2),
                new DirectedGraphAlgorithms.Edge(1, 3),
                new DirectedGraphAlgorithms.Edge(2, 3),
                new DirectedGraphAlgorithms.Edge(3, 4));
        Optional<int[]> opt = DirectedGraphAlgorithms.kahnTopologicalSort(5, dag);
        assertTrue(opt.isPresent());
        int[] order = opt.get();
        int[] pos = new int[5];
        for (int i = 0; i < order.length; i++) pos[order[i]] = i;
        for (DirectedGraphAlgorithms.Edge e : dag) {
            assertTrue(pos[e.u()] < pos[e.v()]);
        }

        List<DirectedGraphAlgorithms.Edge> cyclic = List.of(
                new DirectedGraphAlgorithms.Edge(0, 1),
                new DirectedGraphAlgorithms.Edge(1, 2),
                new DirectedGraphAlgorithms.Edge(2, 0));
        assertTrue(DirectedGraphAlgorithms.kahnTopologicalSort(3, cyclic).isEmpty());
    }

    @Test
    void differentialOracleTarjanMatchesKosaraju() {
        Random rng = new Random(202626L);
        for (int tc = 0; tc < 30; tc++) {
            int n = 2 + rng.nextInt(20);
            int m = rng.nextInt(n * 3 + 1);
            List<DirectedGraphAlgorithms.Edge> edges = new ArrayList<>(m);
            for (int i = 0; i < m; i++) {
                edges.add(new DirectedGraphAlgorithms.Edge(rng.nextInt(n), rng.nextInt(n)));
            }
            assertEquals(
                    normalize(DirectedGraphAlgorithms.kosarajuScc(n, edges)),
                    normalize(DirectedGraphAlgorithms.tarjanScc(n, edges)));
        }
    }

    @Test
    void differentialOracleBridgesAndArticulationPointsMatchNaiveRemoval() {
        Random rng = new Random(7726L);
        for (int tc = 0; tc < 20; tc++) {
            int n = 3 + rng.nextInt(12);
            int m = (n - 1) + rng.nextInt(n + 2);
            List<DirectedGraphAlgorithms.Edge> edges = new ArrayList<>(m);
            for (int i = 0; i < m; i++) {
                int u = rng.nextInt(n);
                int v = rng.nextInt(n);
                if (u != v) edges.add(new DirectedGraphAlgorithms.Edge(u, v));
            }

            int base = countComponents(n, edges, -1, -1);
            List<DirectedGraphAlgorithms.Edge> expectedBridges = new ArrayList<>();
            for (int eIdx = 0; eIdx < edges.size(); eIdx++) {
                if (countComponents(n, edges, -1, eIdx) > base) {
                    DirectedGraphAlgorithms.Edge e = edges.get(eIdx);
                    expectedBridges.add(
                            e.u() < e.v() ? e : new DirectedGraphAlgorithms.Edge(e.v(), e.u()));
                }
            }
            expectedBridges.sort(
                    Comparator.comparingInt(DirectedGraphAlgorithms.Edge::u)
                            .thenComparingInt(DirectedGraphAlgorithms.Edge::v));

            List<Integer> expectedArt = new ArrayList<>();
            for (int v = 0; v < n; v++) {
                if (countComponents(n, edges, v, -1) > base) expectedArt.add(v);
            }

            var res = DirectedGraphAlgorithms.findBridgesAndArticulationPoints(n, edges);
            assertEquals(expectedBridges, res.bridges());
            assertEquals(expectedArt, res.articulationPoints());
        }
    }

    private static List<String> normalize(List<List<Integer>> sccs) {
        return sccs.stream()
                .map(c -> {
                    List<Integer> copy = new ArrayList<>(c);
                    Collections.sort(copy);
                    return copy.stream().map(String::valueOf).collect(Collectors.joining(","));
                })
                .sorted()
                .toList();
    }

    private static int countComponents(
            int n, List<DirectedGraphAlgorithms.Edge> edges, int skipVertex, int skipEdgeIdx) {
        List<List<Integer>> adj = new ArrayList<>(n);
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int i = 0; i < edges.size(); i++) {
            if (i == skipEdgeIdx) continue;
            var e = edges.get(i);
            if (e.u() == skipVertex || e.v() == skipVertex) continue;
            adj.get(e.u()).add(e.v());
            adj.get(e.v()).add(e.u());
        }
        boolean[] visited = new boolean[n];
        int comps = 0;
        ArrayDeque<Integer> q = new ArrayDeque<>();
        for (int i = 0; i < n; i++) {
            if (i == skipVertex || visited[i]) continue;
            comps++;
            visited[i] = true;
            q.add(i);
            while (!q.isEmpty()) {
                int u = q.poll();
                for (int v : adj.get(u)) {
                    if (!visited[v]) {
                        visited[v] = true;
                        q.add(v);
                    }
                }
            }
        }
        return comps;
    }
}
