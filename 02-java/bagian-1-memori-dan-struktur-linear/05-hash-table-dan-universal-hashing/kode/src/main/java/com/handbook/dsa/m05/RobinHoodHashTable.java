package com.handbook.dsa.m05;

import java.util.HashSet;
import java.util.Set;

public final class RobinHoodHashTable<V> {
    private boolean[] occupied;
    private int[] keys;
    private Object[] values;
    private int[] dibs;
    private final UniversalHasher hasher;
    private int size;

    public RobinHoodHashTable(int initialCapacity, long seed) {
        int cap = Math.max(8, initialCapacity);
        this.occupied = new boolean[cap];
        this.keys = new int[cap];
        this.values = new Object[cap];
        this.dibs = new int[cap];
        this.hasher = new UniversalHasher(seed);
    }

    public int size() { return size; }

    public int maxProbeDistance() {
        int max = 0;
        for (int i = 0; i < occupied.length; i++) {
            if (occupied[i] && dibs[i] > max) max = dibs[i];
        }
        return max;
    }

    public void put(int key, V value) {
        if ((size + 1) * 4 > occupied.length * 3) {
            resize(occupied.length * 2);
        }
        insertInternal(key, value);
    }

    private void insertInternal(int key, Object value) {
        int cap = occupied.length;
        int idx = hasher.hashInt(key, cap);
        int dib = 0;
        while (true) {
            if (!occupied[idx]) {
                occupied[idx] = true;
                keys[idx] = key;
                values[idx] = value;
                dibs[idx] = dib;
                size++;
                return;
            }
            if (keys[idx] == key) {
                values[idx] = value;
                return;
            }
            if (dibs[idx] < dib) {
                int tmpKey = keys[idx]; keys[idx] = key; key = tmpKey;
                Object tmpVal = values[idx]; values[idx] = value; value = tmpVal;
                int tmpDib = dibs[idx]; dibs[idx] = dib; dib = tmpDib;
            }
            idx = (idx + 1) % cap;
            dib++;
        }
    }

    @SuppressWarnings("unchecked")
    public V get(int key) {
        int cap = occupied.length;
        int idx = hasher.hashInt(key, cap);
        int dib = 0;
        while (occupied[idx] && dibs[idx] >= dib) {
            if (keys[idx] == key) return (V) values[idx];
            idx = (idx + 1) % cap;
            dib++;
        }
        return null;
    }

    public boolean remove(int key) {
        int cap = occupied.length;
        int idx = hasher.hashInt(key, cap);
        int dib = 0;
        while (occupied[idx] && dibs[idx] >= dib) {
            if (keys[idx] == key) {
                int curr = idx;
                while (true) {
                    int next = (curr + 1) % cap;
                    if (!occupied[next] || dibs[next] == 0) {
                        occupied[curr] = false;
                        values[curr] = null;
                        dibs[curr] = 0;
                        break;
                    }
                    occupied[curr] = true;
                    keys[curr] = keys[next];
                    values[curr] = values[next];
                    dibs[curr] = dibs[next] - 1;
                    curr = next;
                }
                size--;
                return true;
            }
            idx = (idx + 1) % cap;
            dib++;
        }
        return false;
    }

    public void assertInvariants() {
        int count = 0;
        Set<Integer> seen = new HashSet<>();
        for (int i = 0; i < occupied.length; i++) {
            if (!occupied[i]) continue;
            if (!seen.add(keys[i])) throw new IllegalStateException("Kunci duplikat.");
            int home = hasher.hashInt(keys[i], occupied.length);
            int actualDib = (i - home + occupied.length) % occupied.length;
            if (actualDib != dibs[i]) throw new IllegalStateException("DIB tidak konsisten.");
            count++;
        }
        if (count != size) throw new IllegalStateException("Count != size.");
    }

    private void resize(int newCap) {
        boolean[] oldOcc = occupied;
        int[] oldKeys = keys;
        Object[] oldVals = values;

        occupied = new boolean[newCap];
        keys = new int[newCap];
        values = new Object[newCap];
        dibs = new int[newCap];
        size = 0;

        for (int i = 0; i < oldOcc.length; i++) {
            if (oldOcc[i]) insertInternal(oldKeys[i], oldVals[i]);
        }
    }
}
