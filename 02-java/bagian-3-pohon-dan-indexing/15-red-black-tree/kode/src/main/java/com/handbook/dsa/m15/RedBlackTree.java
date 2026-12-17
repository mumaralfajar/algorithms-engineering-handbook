package com.handbook.dsa.m15;

import java.util.Objects;

public final class RedBlackTree<K extends Comparable<K>, V> {
    private static final class Node<K, V> {
        K key;
        V value;
        boolean red;
        Node<K, V> left;
        Node<K, V> right;
        Node<K, V> parent;

        Node(K key, V value, boolean red) {
            this.key = key;
            this.value = value;
            this.red = red;
        }
    }

    private final Node<K, V> nil;
    private Node<K, V> root;
    private int size;

    public RedBlackTree() {
        nil = new Node<>(null, null, false);
        nil.left = nil;
        nil.right = nil;
        nil.parent = nil;
        root = nil;
    }

    public int size() {
        return size;
    }

    public int height() {
        return computeHeight(root);
    }

    public int blackHeight() {
        int bh = 0;
        Node<K, V> curr = root;
        while (curr != nil) {
            if (!curr.red) bh++;
            curr = curr.left;
        }
        return bh;
    }

    public void insert(K key, V value) {
        Objects.requireNonNull(key);
        Node<K, V> y = nil;
        Node<K, V> x = root;
        while (x != nil) {
            y = x;
            int cmp = key.compareTo(x.key);
            if (cmp < 0) x = x.left;
            else if (cmp > 0) x = x.right;
            else {
                x.value = value;
                return;
            }
        }
        Node<K, V> z = new Node<>(key, value, true);
        z.parent = y;
        z.left = nil;
        z.right = nil;
        if (y == nil) root = z;
        else if (key.compareTo(y.key) < 0) y.left = z;
        else y.right = z;

        size++;
        insertFixup(z);
    }

    public V get(K key) {
        Objects.requireNonNull(key);
        Node<K, V> curr = root;
        while (curr != nil) {
            int cmp = key.compareTo(curr.key);
            if (cmp < 0) curr = curr.left;
            else if (cmp > 0) curr = curr.right;
            else return curr.value;
        }
        return null;
    }

    public boolean remove(K key) {
        Objects.requireNonNull(key);
        Node<K, V> z = findNode(key);
        if (z == nil) return false;

        Node<K, V> y = z;
        boolean yOriginalRed = y.red;
        Node<K, V> x;

        if (z.left == nil) {
            x = z.right;
            transplant(z, z.right);
        } else if (z.right == nil) {
            x = z.left;
            transplant(z, z.left);
        } else {
            y = minimum(z.right);
            yOriginalRed = y.red;
            x = y.right;
            if (y.parent == z) {
                x.parent = y;
            } else {
                transplant(y, y.right);
                y.right = z.right;
                y.right.parent = y;
            }
            transplant(z, y);
            y.left = z.left;
            y.left.parent = y;
            y.red = z.red;
        }

        size--;
        if (!yOriginalRed) {
            deleteFixup(x);
        }
        nil.parent = nil;
        return true;
    }

    public void assertInvariants() {
        if (nil.red) throw new IllegalStateException("Sentinel nil harus hitam");
        if (root != nil && root.red) throw new IllegalStateException("Root harus hitam");
        int[] expectedBh = new int[]{-1};
        int counted = verify(root, null, null, 0, expectedBh);
        if (counted != size) {
            throw new IllegalStateException("Size mismatch: " + counted + " != " + size);
        }
    }

    private Node<K, V> findNode(K key) {
        Node<K, V> curr = root;
        while (curr != nil) {
            int cmp = key.compareTo(curr.key);
            if (cmp < 0) curr = curr.left;
            else if (cmp > 0) curr = curr.right;
            else return curr;
        }
        return nil;
    }

    private Node<K, V> minimum(Node<K, V> n) {
        while (n.left != nil) n = n.left;
        return n;
    }

    private void transplant(Node<K, V> u, Node<K, V> v) {
        if (u.parent == nil) root = v;
        else if (u == u.parent.left) u.parent.left = v;
        else u.parent.right = v;
        v.parent = u.parent;
    }

    private void rotateLeft(Node<K, V> x) {
        Node<K, V> y = x.right;
        x.right = y.left;
        if (y.left != nil) y.left.parent = x;
        y.parent = x.parent;
        if (x.parent == nil) root = y;
        else if (x == x.parent.left) x.parent.left = y;
        else x.parent.right = y;
        y.left = x;
        x.parent = y;
    }

    private void rotateRight(Node<K, V> y) {
        Node<K, V> x = y.left;
        y.left = x.right;
        if (x.right != nil) x.right.parent = y;
        x.parent = y.parent;
        if (y.parent == nil) root = x;
        else if (y == y.parent.right) y.parent.right = x;
        else y.parent.left = x;
        x.right = y;
        y.parent = x;
    }

    private void insertFixup(Node<K, V> z) {
        while (z.parent.red) {
            if (z.parent == z.parent.parent.left) {
                Node<K, V> y = z.parent.parent.right;
                if (y.red) {
                    z.parent.red = false;
                    y.red = false;
                    z.parent.parent.red = true;
                    z = z.parent.parent;
                } else {
                    if (z == z.parent.right) {
                        z = z.parent;
                        rotateLeft(z);
                    }
                    z.parent.red = false;
                    z.parent.parent.red = true;
                    rotateRight(z.parent.parent);
                }
            } else {
                Node<K, V> y = z.parent.parent.left;
                if (y.red) {
                    z.parent.red = false;
                    y.red = false;
                    z.parent.parent.red = true;
                    z = z.parent.parent;
                } else {
                    if (z == z.parent.left) {
                        z = z.parent;
                        rotateRight(z);
                    }
                    z.parent.red = false;
                    z.parent.parent.red = true;
                    rotateLeft(z.parent.parent);
                }
            }
        }
        root.red = false;
    }

    private void deleteFixup(Node<K, V> x) {
        while (x != root && !x.red) {
            if (x == x.parent.left) {
                Node<K, V> w = x.parent.right;
                if (w.red) {
                    w.red = false;
                    x.parent.red = true;
                    rotateLeft(x.parent);
                    w = x.parent.right;
                }
                if (!w.left.red && !w.right.red) {
                    w.red = true;
                    x = x.parent;
                } else {
                    if (!w.right.red) {
                        w.left.red = false;
                        w.red = true;
                        rotateRight(w);
                        w = x.parent.right;
                    }
                    w.red = x.parent.red;
                    x.parent.red = false;
                    w.right.red = false;
                    rotateLeft(x.parent);
                    x = root;
                }
            } else {
                Node<K, V> w = x.parent.left;
                if (w.red) {
                    w.red = false;
                    x.parent.red = true;
                    rotateRight(x.parent);
                    w = x.parent.left;
                }
                if (!w.right.red && !w.left.red) {
                    w.red = true;
                    x = x.parent;
                } else {
                    if (!w.left.red) {
                        w.right.red = false;
                        w.red = true;
                        rotateLeft(w);
                        w = x.parent.left;
                    }
                    w.red = x.parent.red;
                    x.parent.red = false;
                    w.left.red = false;
                    rotateRight(x.parent);
                    x = root;
                }
            }
        }
        x.red = false;
    }

    private int computeHeight(Node<K, V> n) {
        if (n == nil) return 0;
        return 1 + Math.max(computeHeight(n.left), computeHeight(n.right));
    }

    private int verify(Node<K, V> n, K min, K max, int blackSoFar, int[] expectedBh) {
        if (n == nil) {
            if (expectedBh[0] == -1) expectedBh[0] = blackSoFar;
            else if (blackSoFar != expectedBh[0])
                throw new IllegalStateException("Black-height mismatch");
            return 0;
        }
        if (min != null && n.key.compareTo(min) <= 0)
            throw new IllegalStateException("BST invariant dilanggar");
        if (max != null && n.key.compareTo(max) >= 0)
            throw new IllegalStateException("BST invariant dilanggar");
        if (n.red && (n.left.red || n.right.red))
            throw new IllegalStateException("Dua node merah berurutan");
        int nextBh = blackSoFar + (n.red ? 0 : 1);
        return 1 + verify(n.left, min, n.key, nextBh, expectedBh)
                 + verify(n.right, n.key, max, nextBh, expectedBh);
    }
}
