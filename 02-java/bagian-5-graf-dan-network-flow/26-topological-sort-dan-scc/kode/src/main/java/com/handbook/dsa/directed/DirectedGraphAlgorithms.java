package com.handbook.dsa.directed;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

public final class DirectedGraphAlgorithms {
    private DirectedGraphAlgorithms() {}

    public record Edge(int u, int v) {}

    public record ConnectivityResult(List<Edge> bridges, List<Integer> articulationPoints) {}

    private record AdjEdge(int to, int edgeId) {}

    public static Optional<int[]> kahnTopologicalSort(int n, List<Edge> edges) {
        if (n < 0) throw new IllegalArgumentException("n < 0");
        List<List<Integer>> adj = new ArrayList<>(n);
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        int[] inDegree = new int[n];

        for (Edge e : edges) {
            adj.get(e.u()).add(e.v());
            inDegree[e.v()]++;
        }

        ArrayDeque<Integer> queue = new ArrayDeque<>();
        for (int i = 0; i < n; i++) {
            if (inDegree[i] == 0) queue.add(i);
        }

        int[] order = new int[n];
        int idx = 0;
        while (!queue.isEmpty()) {
            int u = queue.poll();
            order[idx++] = u;
            for (int v : adj.get(u)) {
                if (--inDegree[v] == 0) {
                    queue.add(v);
                }
            }
        }

        return idx == n ? Optional.of(order) : Optional.empty();
    }

    public static List<List<Integer>> tarjanScc(int n, List<Edge> edges) {
        if (n < 0) throw new IllegalArgumentException("n < 0");
        List<List<Integer>> adj = new ArrayList<>(n);
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (Edge e : edges) adj.get(e.u()).add(e.v());

        int[] disc = new int[n];
        int[] low = new int[n];
        boolean[] onStack = new boolean[n];
        Arrays.fill(disc, -1);
        ArrayDeque<Integer> stack = new ArrayDeque<>();
        List<List<Integer>> sccs = new ArrayList<>();
        int[] timer = new int[1];

        for (int i = 0; i < n; i++) {
            if (disc[i] == -1) {
                tarjanDfs(i, adj, disc, low, onStack, stack, sccs, timer);
            }
        }
        return sccs;
    }

    private static void tarjanDfs(
            int u,
            List<List<Integer>> adj,
            int[] disc,
            int[] low,
            boolean[] onStack,
            ArrayDeque<Integer> stack,
            List<List<Integer>> sccs,
            int[] timer) {
        disc[u] = low[u] = timer[0]++;
        stack.push(u);
        onStack[u] = true;

        for (int v : adj.get(u)) {
            if (disc[v] == -1) {
                tarjanDfs(v, adj, disc, low, onStack, stack, sccs, timer);
                if (low[v] < low[u]) low[u] = low[v];
            } else if (onStack[v]) {
                if (disc[v] < low[u]) low[u] = disc[v];
            }
        }

        if (low[u] == disc[u]) {
            List<Integer> comp = new ArrayList<>();
            while (true) {
                int w = stack.pop();
                onStack[w] = false;
                comp.add(w);
                if (w == u) break;
            }
            sccs.add(comp);
        }
    }

    public static List<List<Integer>> kosarajuScc(int n, List<Edge> edges) {
        if (n < 0) throw new IllegalArgumentException("n < 0");
        List<List<Integer>> adj = new ArrayList<>(n);
        List<List<Integer>> rev = new ArrayList<>(n);
        for (int i = 0; i < n; i++) {
            adj.add(new ArrayList<>());
            rev.add(new ArrayList<>());
        }
        for (Edge e : edges) {
            adj.get(e.u()).add(e.v());
            rev.get(e.v()).add(e.u());
        }

        boolean[] visited = new boolean[n];
        List<Integer> finishOrder = new ArrayList<>(n);
        for (int i = 0; i < n; i++) {
            if (!visited[i]) {
                kosarajuDfs1(i, adj, visited, finishOrder);
            }
        }

        Arrays.fill(visited, false);
        List<List<Integer>> sccs = new ArrayList<>();
        for (int i = finishOrder.size() - 1; i >= 0; i--) {
            int u = finishOrder.get(i);
            if (!visited[u]) {
                List<Integer> comp = new ArrayList<>();
                kosarajuDfs2(u, rev, visited, comp);
                sccs.add(comp);
            }
        }
        return sccs;
    }

    private static void kosarajuDfs1(
            int u, List<List<Integer>> adj, boolean[] visited, List<Integer> finishOrder) {
        visited[u] = true;
        for (int v : adj.get(u)) {
            if (!visited[v]) kosarajuDfs1(v, adj, visited, finishOrder);
        }
        finishOrder.add(u);
    }

    private static void kosarajuDfs2(
            int u, List<List<Integer>> rev, boolean[] visited, List<Integer> comp) {
        visited[u] = true;
        comp.add(u);
        for (int v : rev.get(u)) {
            if (!visited[v]) kosarajuDfs2(v, rev, visited, comp);
        }
    }

    public static ConnectivityResult findBridgesAndArticulationPoints(
            int n, List<Edge> undirectedEdges) {
        if (n < 0) throw new IllegalArgumentException("n < 0");
        List<List<AdjEdge>> adj = new ArrayList<>(n);
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());

        for (int id = 0; id < undirectedEdges.size(); id++) {
            Edge e = undirectedEdges.get(id);
            if (e.u() == e.v()) continue;
            adj.get(e.u()).add(new AdjEdge(e.v(), id));
            adj.get(e.v()).add(new AdjEdge(e.u(), id));
        }

        int[] disc = new int[n];
        int[] low = new int[n];
        Arrays.fill(disc, -1);
        boolean[] isArticulation = new boolean[n];
        List<Edge> bridges = new ArrayList<>();
        int[] timer = new int[1];

        for (int i = 0; i < n; i++) {
            if (disc[i] == -1) {
                lowLinkDfs(i, -1, adj, disc, low, isArticulation, bridges, timer);
            }
        }

        List<Integer> artPoints = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            if (isArticulation[i]) artPoints.add(i);
        }
        bridges.sort(Comparator.comparingInt(Edge::u).thenComparingInt(Edge::v));
        return new ConnectivityResult(bridges, artPoints);
    }

    private static void lowLinkDfs(
            int u,
            int parentEdgeId,
            List<List<AdjEdge>> adj,
            int[] disc,
            int[] low,
            boolean[] isArticulation,
            List<Edge> bridges,
            int[] timer) {
        disc[u] = low[u] = timer[0]++;
        int children = 0;

        for (AdjEdge ae : adj.get(u)) {
            if (ae.edgeId() == parentEdgeId) continue;
            int v = ae.to();
            if (disc[v] != -1) {
                if (disc[v] < low[u]) low[u] = disc[v];
            } else {
                children++;
                lowLinkDfs(v, ae.edgeId(), adj, disc, low, isArticulation, bridges, timer);
                if (low[v] < low[u]) low[u] = low[v];

                if (parentEdgeId != -1 && low[v] >= disc[u]) {
                    isArticulation[u] = true;
                }
                if (low[v] > disc[u]) {
                    bridges.add(u < v ? new Edge(u, v) : new Edge(v, u));
                }
            }
        }

        if (parentEdgeId == -1 && children > 1) {
            isArticulation[u] = true;
        }
    }
}
