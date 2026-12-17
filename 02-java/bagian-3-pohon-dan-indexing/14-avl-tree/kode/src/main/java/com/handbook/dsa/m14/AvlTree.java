package com.handbook.dsa.m14;

import java.util.Objects;

public final class AvlTree<K extends Comparable<K>, V> {
    private static final class Node<K, V> {
        K key;
        V value;
        Node<K, V> left;
        Node<K, V> right;
        int height = 1;

        Node(K key, V value) {
            this.key = key;
            this.value = value;
        }
    }

    private Node<K, V> root;
    private int size;

    public int size() {
        return size;
    }

    public int height() {
        return heightOf(root);
    }

    public void insert(K key, V value) {
        Objects.requireNonNull(key);
        boolean[] inserted = new boolean[1];
        root = insert(root, key, value, inserted);
        if (inserted[0]) size++;
    }

    public V get(K key) {
        Objects.requireNonNull(key);
        Node<K, V> curr = root;
        while (curr != null) {
            int cmp = key.compareTo(curr.key);
            if (cmp < 0) curr = curr.left;
            else if (cmp > 0) curr = curr.right;
            else return curr.value;
        }
        return null;
    }

    public boolean remove(K key) {
        Objects.requireNonNull(key);
        boolean[] removed = new boolean[1];
        root = remove(root, key, removed);
        if (removed[0]) size--;
        return removed[0];
    }

    public void assertInvariants() {
        int counted = verify(root, null, null);
        if (counted != size) {
            throw new IllegalStateException("Size mismatch: " + counted + " != " + size);
        }
    }

    private static <K, V> int heightOf(Node<K, V> n) {
        return n == null ? 0 : n.height;
    }

    private static <K, V> int balanceFactor(Node<K, V> n) {
        return n == null ? 0 : heightOf(n.left) - heightOf(n.right);
    }

    private static <K, V> void updateHeight(Node<K, V> n) {
        n.height = 1 + Math.max(heightOf(n.left), heightOf(n.right));
    }

    private static <K, V> Node<K, V> rotateRight(Node<K, V> y) {
        Node<K, V> x = y.left;
        Node<K, V> t2 = x.right;
        x.right = y;
        y.left = t2;
        updateHeight(y);
        updateHeight(x);
        return x;
    }

    private static <K, V> Node<K, V> rotateLeft(Node<K, V> x) {
        Node<K, V> y = x.right;
        Node<K, V> t2 = y.left;
        y.left = x;
        x.right = t2;
        updateHeight(x);
        updateHeight(y);
        return y;
    }

    private static <K, V> Node<K, V> rebalance(Node<K, V> n) {
        updateHeight(n);
        int bf = balanceFactor(n);
        if (bf > 1) {
            if (balanceFactor(n.left) < 0) {
                n.left = rotateLeft(n.left);
            }
            return rotateRight(n);
        }
        if (bf < -1) {
            if (balanceFactor(n.right) > 0) {
                n.right = rotateRight(n.right);
            }
            return rotateLeft(n);
        }
        return n;
    }

    private Node<K, V> insert(Node<K, V> n, K key, V value, boolean[] inserted) {
        if (n == null) {
            inserted[0] = true;
            return new Node<>(key, value);
        }
        int cmp = key.compareTo(n.key);
        if (cmp < 0) n.left = insert(n.left, key, value, inserted);
        else if (cmp > 0) n.right = insert(n.right, key, value, inserted);
        else {
            n.value = value;
            return n;
        }
        return rebalance(n);
    }

    private Node<K, V> remove(Node<K, V> n, K key, boolean[] removed) {
        if (n == null) return null;
        int cmp = key.compareTo(n.key);
        if (cmp < 0) {
            n.left = remove(n.left, key, removed);
        } else if (cmp > 0) {
            n.right = remove(n.right, key, removed);
        } else {
            removed[0] = true;
            if (n.left == null) return n.right;
            if (n.right == null) return n.left;
            Node<K, V> minRight = n.right;
            while (minRight.left != null) minRight = minRight.left;
            n.key = minRight.key;
            n.value = minRight.value;
            n.right = remove(n.right, minRight.key, new boolean[1]);
        }
        return rebalance(n);
    }

    private int verify(Node<K, V> n, K min, K max) {
        if (n == null) return 0;
        if (min != null && n.key.compareTo(min) <= 0)
            throw new IllegalStateException("BST invariant dilanggar");
        if (max != null && n.key.compareTo(max) >= 0)
            throw new IllegalStateException("BST invariant dilanggar");
        int left = verify(n.left, min, n.key);
        int right = verify(n.right, n.key, max);
        int expH = 1 + Math.max(heightOf(n.left), heightOf(n.right));
        if (n.height != expH)
            throw new IllegalStateException("Height invariant gagal");
        int bf = balanceFactor(n);
        if (bf < -1 || bf > 1)
            throw new IllegalStateException("Balance factor AVL dilanggar: " + bf);
        return 1 + left + right;
    }
}
