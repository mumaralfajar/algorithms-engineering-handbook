package com.handbook.dsa.m03;

import java.util.ArrayList;
import java.util.IdentityHashMap;
import java.util.List;
import java.util.Random;
import java.util.Set;
import java.util.Collections;

public final class SkipList<K extends Comparable<K>, V> {
    private static final int MAX_LEVEL = 16;

    private static final class SkipNode<K, V> {
        final K key;
        V value;
        final SkipNode<K, V>[] forward;

        @SuppressWarnings("unchecked")
        SkipNode(K key, V value, int level) {
            this.key = key;
            this.value = value;
            this.forward = (SkipNode<K, V>[]) new SkipNode<?, ?>[level];
        }
    }

    private final SkipNode<K, V> head = new SkipNode<>(null, null, MAX_LEVEL);
    private final Random rng;
    private int currentLevel = 1;
    private int size;
    private int lastSearchSteps;

    public SkipList(long seed) {
        this.rng = new Random(seed);
    }

    public int size() { return size; }
    public int getLastSearchSteps() { return lastSearchSteps; }

    private int randomLevel() {
        int lvl = 1;
        while (lvl < MAX_LEVEL && rng.nextBoolean()) {
            lvl++;
        }
        return lvl;
    }

    public V get(K key) {
        int steps = 0;
        SkipNode<K, V> curr = head;
        for (int i = currentLevel - 1; i >= 0; i--) {
            while (curr.forward[i] != null && curr.forward[i].key.compareTo(key) < 0) {
                curr = curr.forward[i];
                steps++;
            }
        }
        curr = curr.forward[0];
        steps++;
        lastSearchSteps = steps;
        return (curr != null && curr.key.compareTo(key) == 0) ? curr.value : null;
    }

    public void put(K key, V value) {
        @SuppressWarnings("unchecked")
        SkipNode<K, V>[] update = (SkipNode<K, V>[]) new SkipNode<?, ?>[MAX_LEVEL];
        SkipNode<K, V> curr = head;
        for (int i = currentLevel - 1; i >= 0; i--) {
            while (curr.forward[i] != null && curr.forward[i].key.compareTo(key) < 0) {
                curr = curr.forward[i];
            }
            update[i] = curr;
        }
        curr = curr.forward[0];
        if (curr != null && curr.key.compareTo(key) == 0) {
            curr.value = value;
            return;
        }

        int newLvl = randomLevel();
        if (newLvl > currentLevel) {
            for (int i = currentLevel; i < newLvl; i++) update[i] = head;
            currentLevel = newLvl;
        }
        SkipNode<K, V> node = new SkipNode<>(key, value, newLvl);
        for (int i = 0; i < newLvl; i++) {
            node.forward[i] = update[i].forward[i];
            update[i].forward[i] = node;
        }
        size++;
    }

    public boolean remove(K key) {
        @SuppressWarnings("unchecked")
        SkipNode<K, V>[] update = (SkipNode<K, V>[]) new SkipNode<?, ?>[MAX_LEVEL];
        SkipNode<K, V> curr = head;
        for (int i = currentLevel - 1; i >= 0; i--) {
            while (curr.forward[i] != null && curr.forward[i].key.compareTo(key) < 0) {
                curr = curr.forward[i];
            }
            update[i] = curr;
        }
        curr = curr.forward[0];
        if (curr == null || curr.key.compareTo(key) != 0) return false;

        for (int i = 0; i < currentLevel; i++) {
            if (update[i].forward[i] != curr) break;
            update[i].forward[i] = curr.forward[i];
        }
        while (currentLevel > 1 && head.forward[currentLevel - 1] == null) {
            currentLevel--;
        }
        size--;
        return true;
    }

    public List<K> rangeKeys(K minInclusive, K maxInclusive) {
        List<K> result = new ArrayList<>();
        SkipNode<K, V> curr = head;
        for (int i = currentLevel - 1; i >= 0; i--) {
            while (curr.forward[i] != null && curr.forward[i].key.compareTo(minInclusive) < 0) {
                curr = curr.forward[i];
            }
        }
        curr = curr.forward[0];
        while (curr != null && curr.key.compareTo(maxInclusive) <= 0) {
            result.add(curr.key);
            curr = curr.forward[0];
        }
        return result;
    }

    public void assertInvariants() {
        Set<SkipNode<K, V>> base = Collections.newSetFromMap(new IdentityHashMap<>());
        SkipNode<K, V> curr = head.forward[0];
        SkipNode<K, V> prev = null;
        int count0 = 0;
        while (curr != null) {
            if (prev != null && prev.key.compareTo(curr.key) >= 0) {
                throw new IllegalStateException("Level 0 tidak terurut ketat.");
            }
            base.add(curr);
            count0++;
            prev = curr;
            curr = curr.forward[0];
        }
        if (count0 != size) throw new IllegalStateException("Level 0 count != size.");

        for (int lvl = 1; lvl < currentLevel; lvl++) {
            SkipNode<K, V> c = head.forward[lvl];
            SkipNode<K, V> p = null;
            while (c != null) {
                if (!base.contains(c)) throw new IllegalStateException("Node level > 0 tidak ada di level 0.");
                if (p != null && p.key.compareTo(c.key) >= 0) {
                    throw new IllegalStateException("Level " + lvl + " tidak terurut ketat.");
                }
                p = c;
                c = c.forward[lvl];
            }
        }
    }
}
