package com.handbook.dsa.m09;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

public final class DaryMinHeap<E extends Comparable<E>> {
    private final int d;
    private final List<E> items;

    public DaryMinHeap(int arity) {
        this(arity, null);
    }

    public DaryMinHeap(int arity, Collection<E> initial) {
        if (arity < 2) throw new IllegalArgumentException("arity >= 2");
        this.d = arity;
        this.items = initial == null ? new ArrayList<>() : new ArrayList<>(initial);
        if (this.items.size() > 1) buildHeap();
    }

    public int size() { return items.size(); }

    public void push(E item) {
        items.add(item);
        siftUp(items.size() - 1);
    }

    public E popMin() {
        if (items.isEmpty()) throw new IllegalStateException("Heap kosong.");
        E min = items.get(0);
        int last = items.size() - 1;
        items.set(0, items.get(last));
        items.remove(last);
        if (!items.isEmpty()) siftDown(0);
        return min;
    }

    private void buildHeap() {
        for (int i = (items.size() - 2) / d; i >= 0; i--) {
            siftDown(i);
        }
    }

    private void siftUp(int idx) {
        E item = items.get(idx);
        while (idx > 0) {
            int parent = (idx - 1) / d;
            if (item.compareTo(items.get(parent)) >= 0) break;
            items.set(idx, items.get(parent));
            idx = parent;
        }
        items.set(idx, item);
    }

    private void siftDown(int idx) {
        E item = items.get(idx);
        int n = items.size();
        while (true) {
            int first = d * idx + 1;
            if (first >= n) break;
            int best = first;
            int last = Math.min(n, first + d);
            for (int c = first + 1; c < last; c++) {
                if (items.get(c).compareTo(items.get(best)) < 0) best = c;
            }
            if (item.compareTo(items.get(best)) <= 0) break;
            items.set(idx, items.get(best));
            idx = best;
        }
        items.set(idx, item);
    }

    public void assertInvariants() {
        for (int i = 1; i < items.size(); i++) {
            int p = (i - 1) / d;
            if (items.get(p).compareTo(items.get(i)) > 0) {
                throw new IllegalStateException("Heap invariant dilanggar di " + i);
            }
        }
    }
}
