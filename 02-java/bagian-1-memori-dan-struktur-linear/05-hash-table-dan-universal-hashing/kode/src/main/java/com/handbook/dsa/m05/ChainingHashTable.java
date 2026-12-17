package com.handbook.dsa.m05;

import java.util.HashSet;
import java.util.Set;

public final class ChainingHashTable<V> {
    private static final class Entry<V> {
        final int key;
        V value;
        Entry<V> next;

        Entry(int key, V value, Entry<V> next) {
            this.key = key;
            this.value = value;
            this.next = next;
        }
    }

    private Entry<V>[] buckets;
    private final UniversalHasher hasher;
    private int size;

    @SuppressWarnings("unchecked")
    public ChainingHashTable(int initialCapacity, long seed) {
        this.buckets = (Entry<V>[]) new Entry<?>[Math.max(8, initialCapacity)];
        this.hasher = new UniversalHasher(seed);
    }

    public int size() { return size; }

    public void put(int key, V value) {
        if ((size + 1) * 4 > buckets.length * 3) {
            resize(buckets.length * 2);
        }
        int idx = hasher.hashInt(key, buckets.length);
        for (Entry<V> curr = buckets[idx]; curr != null; curr = curr.next) {
            if (curr.key == key) {
                curr.value = value;
                return;
            }
        }
        buckets[idx] = new Entry<>(key, value, buckets[idx]);
        size++;
    }

    public V get(int key) {
        int idx = hasher.hashInt(key, buckets.length);
        for (Entry<V> curr = buckets[idx]; curr != null; curr = curr.next) {
            if (curr.key == key) return curr.value;
        }
        return null;
    }

    public boolean remove(int key) {
        int idx = hasher.hashInt(key, buckets.length);
        Entry<V> prev = null;
        for (Entry<V> curr = buckets[idx]; curr != null; prev = curr, curr = curr.next) {
            if (curr.key == key) {
                if (prev == null) buckets[idx] = curr.next;
                else prev.next = curr.next;
                size--;
                return true;
            }
        }
        return false;
    }

    public void assertInvariants() {
        int total = 0;
        for (int i = 0; i < buckets.length; i++) {
            Set<Integer> seen = new HashSet<>();
            for (Entry<V> curr = buckets[i]; curr != null; curr = curr.next) {
                if (hasher.hashInt(curr.key, buckets.length) != i) {
                    throw new IllegalStateException("Entri berada di bucket salah.");
                }
                if (!seen.add(curr.key)) {
                    throw new IllegalStateException("Duplikat kunci di bucket.");
                }
                total++;
            }
        }
        if (total != size) throw new IllegalStateException("Total entri != size.");
    }

    @SuppressWarnings("unchecked")
    private void resize(int newCap) {
        Entry<V>[] old = buckets;
        buckets = (Entry<V>[]) new Entry<?>[newCap];
        for (Entry<V> head : old) {
            Entry<V> curr = head;
            while (curr != null) {
                Entry<V> next = curr.next;
                int idx = hasher.hashInt(curr.key, newCap);
                curr.next = buckets[idx];
                buckets[idx] = curr;
                curr = next;
            }
        }
    }
}
