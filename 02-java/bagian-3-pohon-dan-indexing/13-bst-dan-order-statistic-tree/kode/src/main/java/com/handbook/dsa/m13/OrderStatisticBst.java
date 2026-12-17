package com.handbook.dsa.m13;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

public final class OrderStatisticBst<K extends Comparable<K>, V> {
    private static final class Node<K, V> {
        K key;
        V value;
        Node<K, V> left;
        Node<K, V> right;
        int size = 1;

        Node(K key, V value) {
            this.key = key;
            this.value = value;
        }
    }

    private Node<K, V> root;

    public int size() {
        return sizeOf(root);
    }

    public void insert(K key, V value) {
        Objects.requireNonNull(key);
        root = insert(root, key, value);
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
        return removed[0];
    }

    public K select(int zeroBasedRank) {
        if (zeroBasedRank < 0 || zeroBasedRank >= size()) {
            throw new IndexOutOfBoundsException("Rank di luar batas: " + zeroBasedRank);
        }
        Node<K, V> curr = root;
        int k = zeroBasedRank;
        while (true) {
            int leftSize = sizeOf(curr.left);
            if (k < leftSize) {
                curr = curr.left;
            } else if (k > leftSize) {
                k -= leftSize + 1;
                curr = curr.right;
            } else {
                return curr.key;
            }
        }
    }

    public int rank(K key) {
        Objects.requireNonNull(key);
        int r = 0;
        Node<K, V> curr = root;
        while (curr != null) {
            int cmp = key.compareTo(curr.key);
            if (cmp <= 0) {
                curr = curr.left;
            } else {
                r += sizeOf(curr.left) + 1;
                curr = curr.right;
            }
        }
        return r;
    }

    public K successor(K key) {
        Node<K, V> curr = root;
        Node<K, V> candidate = null;
        while (curr != null) {
            if (key.compareTo(curr.key) < 0) {
                candidate = curr;
                curr = curr.left;
            } else {
                curr = curr.right;
            }
        }
        return candidate == null ? null : candidate.key;
    }

    public K predecessor(K key) {
        Node<K, V> curr = root;
        Node<K, V> candidate = null;
        while (curr != null) {
            if (key.compareTo(curr.key) > 0) {
                candidate = curr;
                curr = curr.right;
            } else {
                curr = curr.left;
            }
        }
        return candidate == null ? null : candidate.key;
    }

    public List<K> inOrderKeys() {
        List<K> list = new ArrayList<>(size());
        inOrder(root, list);
        return list;
    }

    public void assertInvariants() {
        int counted = verify(root, null, null);
        if (counted != size()) {
            throw new IllegalStateException("Size mismatch: " + counted + " != " + size());
        }
    }

    private static <K, V> int sizeOf(Node<K, V> node) {
        return node == null ? 0 : node.size;
    }

    private static <K, V> void updateSize(Node<K, V> node) {
        node.size = 1 + sizeOf(node.left) + sizeOf(node.right);
    }

    private Node<K, V> insert(Node<K, V> node, K key, V value) {
        if (node == null) return new Node<>(key, value);
        int cmp = key.compareTo(node.key);
        if (cmp < 0) node.left = insert(node.left, key, value);
        else if (cmp > 0) node.right = insert(node.right, key, value);
        else node.value = value;
        updateSize(node);
        return node;
    }

    private Node<K, V> remove(Node<K, V> node, K key, boolean[] removed) {
        if (node == null) return null;
        int cmp = key.compareTo(node.key);
        if (cmp < 0) {
            node.left = remove(node.left, key, removed);
        } else if (cmp > 0) {
            node.right = remove(node.right, key, removed);
        } else {
            removed[0] = true;
            if (node.left == null) return node.right;
            if (node.right == null) return node.left;

            Node<K, V> minRight = node.right;
            while (minRight.left != null) minRight = minRight.left;
            node.key = minRight.key;
            node.value = minRight.value;
            node.right = remove(node.right, minRight.key, new boolean[1]);
        }
        updateSize(node);
        return node;
    }

    private static <K, V> void inOrder(Node<K, V> node, List<K> list) {
        if (node == null) return;
        inOrder(node.left, list);
        list.add(node.key);
        inOrder(node.right, list);
    }

    private int verify(Node<K, V> node, K min, K max) {
        if (node == null) return 0;
        if (min != null && node.key.compareTo(min) <= 0)
            throw new IllegalStateException("BST invariant dilanggar");
        if (max != null && node.key.compareTo(max) >= 0)
            throw new IllegalStateException("BST invariant dilanggar");
        int left = verify(node.left, min, node.key);
        int right = verify(node.right, node.key, max);
        int expected = 1 + left + right;
        if (node.size != expected)
            throw new IllegalStateException("SubtreeSize invariant gagal");
        return expected;
    }
}
