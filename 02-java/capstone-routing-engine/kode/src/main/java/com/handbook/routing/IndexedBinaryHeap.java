package com.handbook.routing;

import java.util.Arrays;

/**
 * Indexed Binary Min-Heap berbasis primitive arrays (int[] heapVertex, int[] pos, long[] dist)
 * dengan operasi pushOrDecrease O(log V) dan nol alokasi wrapper per operasi.
 */
public final class IndexedBinaryHeap {
    private final int[] heap;
    private final int[] pos;
    private final long[] dist;
    private int size;

    public IndexedBinaryHeap(int maxVertices) {
        this.heap = new int[maxVertices];
        this.pos = new int[maxVertices];
        this.dist = new long[maxVertices];
        Arrays.fill(this.pos, -1);
        Arrays.fill(this.dist, Long.MAX_VALUE);
    }

    public int size() { return size; }
    public boolean isEmpty() { return size == 0; }
    public long distanceOf(int vertex) { return dist[vertex]; }

    public void pushOrDecrease(int vertex, long newDist) {
        if (pos[vertex] == -1) {
            int idx = size++;
            heap[idx] = vertex;
            pos[vertex] = idx;
            dist[vertex] = newDist;
            siftUp(idx);
        } else if (newDist < dist[vertex]) {
            dist[vertex] = newDist;
            siftUp(pos[vertex]);
        }
    }

    public int popMinVertex() {
        if (size == 0) throw new IllegalStateException("Heap kosong.");
        int minVertex = heap[0];
        pos[minVertex] = -1;
        int lastIdx = --size;
        if (lastIdx > 0) {
            int moved = heap[lastIdx];
            heap[0] = moved;
            pos[moved] = 0;
            siftDown(0);
        }
        return minVertex;
    }

    public void assertInvariants() {
        for (int i = 0; i < size; i++) {
            int v = heap[i];
            if (pos[v] != i) throw new IllegalStateException("Peta pos tidak sinkron di indeks " + i);
            if (i > 0) {
                int p = (i - 1) >>> 1;
                if (dist[heap[p]] > dist[v]) {
                    throw new IllegalStateException("Heap invariant dilanggar di indeks " + i);
                }
            }
        }
    }

    private void siftUp(int idx) {
        int v = heap[idx];
        long d = dist[v];
        while (idx > 0) {
            int p = (idx - 1) >>> 1;
            int pv = heap[p];
            if (d >= dist[pv]) break;
            heap[idx] = pv;
            pos[pv] = idx;
            idx = p;
        }
        heap[idx] = v;
        pos[v] = idx;
    }

    private void siftDown(int idx) {
        int v = heap[idx];
        long d = dist[v];
        while (true) {
            int l = (idx << 1) + 1;
            if (l >= size) break;
            int r = l + 1;
            int bestIdx = (r < size && dist[heap[r]] < dist[heap[l]]) ? r : l;
            int bestV = heap[bestIdx];
            if (d <= dist[bestV]) break;
            heap[idx] = bestV;
            pos[bestV] = idx;
            idx = bestIdx;
        }
        heap[idx] = v;
        pos[v] = idx;
    }
}
