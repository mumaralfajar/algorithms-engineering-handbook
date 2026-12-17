package com.handbook.dsa.graph;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/**
 * Representasi graf padat memori berbasis Compressed Sparse Row (CSR).
 * Seluruh edge disimpan dalam dua array primitif int[] (offsets dan targets) tanpa wrapper object.
 */
public final class CsrGraph {
    public record Edge(int u, int v) {}

    public enum EdgeKind {
        TREE,
        BACK,
        FORWARD,
        CROSS
    }

    public record ClassifiedEdge(int u, int v, EdgeKind kind) {}

    public record BfsResult(int[] distances, int[] parents) {
        public int[] reconstructPath(int target) {
            if (target < 0 || target >= distances.length) {
                throw new IllegalArgumentException("Target out of range: " + target);
            }
            if (distances[target] < 0) {
                return new int[0];
            }
            List<Integer> rev = new ArrayList<>();
            for (int cur = target; cur != -1; cur = parents[cur]) {
                rev.add(cur);
            }
            int[] path = new int[rev.size()];
            for (int i = 0; i < rev.size(); i++) {
                path[i] = rev.get(rev.size() - 1 - i);
            }
            return path;
        }
    }

    public record DfsClassificationResult(
            int[] discoveryTime,
            int[] finishTime,
            List<ClassifiedEdge> edges,
            boolean hasCycle) {}

    private final int vertexCount;
    private final int[] offsets;
    private final int[] targets;

    private CsrGraph(int vertexCount, int[] offsets, int[] targets) {
        this.vertexCount = vertexCount;
        this.offsets = offsets;
        this.targets = targets;
    }

    public static CsrGraph buildDirected(int vertexCount, List<Edge> edges) {
        if (vertexCount < 0) {
            throw new IllegalArgumentException("vertexCount < 0");
        }
        int[] offsets = new int[vertexCount + 1];
        for (Edge e : edges) {
            validateVertex(e.u(), vertexCount);
            validateVertex(e.v(), vertexCount);
            offsets[e.u() + 1]++;
        }
        for (int i = 1; i <= vertexCount; i++) {
            offsets[i] += offsets[i - 1];
        }
        int[] cursor = offsets.clone();
        int[] targets = new int[edges.size()];
        for (Edge e : edges) {
            targets[cursor[e.u()]++] = e.v();
        }
        return new CsrGraph(vertexCount, offsets, targets);
    }

    public static CsrGraph buildUndirected(int vertexCount, List<Edge> edges) {
        List<Edge> directed = new ArrayList<>(edges.size() * 2);
        for (Edge e : edges) {
            directed.add(e);
            if (e.u() != e.v()) {
                directed.add(new Edge(e.v(), e.u()));
            }
        }
        return buildDirected(vertexCount, directed);
    }

    public int vertexCount() {
        return vertexCount;
    }

    public int edgeCount() {
        return targets.length;
    }

    public int edgeStart(int u) {
        validateVertex(u, vertexCount);
        return offsets[u];
    }

    public int edgeEnd(int u) {
        validateVertex(u, vertexCount);
        return offsets[u + 1];
    }

    public int targetAt(int edgeIdx) {
        return targets[edgeIdx];
    }

    public int[] neighborsArray(int u) {
        validateVertex(u, vertexCount);
        return Arrays.copyOfRange(targets, offsets[u], offsets[u + 1]);
    }

    public BfsResult bfsShortestPath(int source) {
        validateVertex(source, vertexCount);
        int[] dist = new int[vertexCount];
        int[] parent = new int[vertexCount];
        Arrays.fill(dist, -1);
        Arrays.fill(parent, -1);

        ArrayDeque<Integer> queue = new ArrayDeque<>();
        dist[source] = 0;
        queue.add(source);

        while (!queue.isEmpty()) {
            int u = queue.poll();
            int nextDist = dist[u] + 1;
            for (int idx = offsets[u]; idx < offsets[u + 1]; idx++) {
                int v = targets[idx];
                if (dist[v] == -1) {
                    dist[v] = nextDist;
                    parent[v] = u;
                    queue.add(v);
                }
            }
        }

        return new BfsResult(dist, parent);
    }

    public DfsClassificationResult classifyDfsEdges() {
        byte[] color = new byte[vertexCount]; // 0=White, 1=Gray, 2=Black
        int[] discovery = new int[vertexCount];
        int[] finish = new int[vertexCount];
        List<ClassifiedEdge> classified = new ArrayList<>(targets.length);
        int[] time = new int[1];
        boolean[] hasCycle = new boolean[1];

        for (int u = 0; u < vertexCount; u++) {
            if (color[u] == 0) {
                dfsClassify(u, color, discovery, finish, classified, time, hasCycle);
            }
        }
        return new DfsClassificationResult(discovery, finish, classified, hasCycle[0]);
    }

    private void dfsClassify(
            int u,
            byte[] color,
            int[] discovery,
            int[] finish,
            List<ClassifiedEdge> classified,
            int[] time,
            boolean[] hasCycle) {
        color[u] = 1;
        discovery[u] = ++time[0];

        for (int idx = offsets[u]; idx < offsets[u + 1]; idx++) {
            int v = targets[idx];
            if (color[v] == 0) {
                classified.add(new ClassifiedEdge(u, v, EdgeKind.TREE));
                dfsClassify(v, color, discovery, finish, classified, time, hasCycle);
            } else if (color[v] == 1) {
                classified.add(new ClassifiedEdge(u, v, EdgeKind.BACK));
                hasCycle[0] = true;
            } else {
                EdgeKind kind = discovery[u] < discovery[v] ? EdgeKind.FORWARD : EdgeKind.CROSS;
                classified.add(new ClassifiedEdge(u, v, kind));
            }
        }

        color[u] = 2;
        finish[u] = ++time[0];
    }

    private static void validateVertex(int u, int vertexCount) {
        if (u < 0 || u >= vertexCount) {
            throw new IllegalArgumentException("Vertex out of range: " + u);
        }
    }
}
