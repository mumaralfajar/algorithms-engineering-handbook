package com.handbook.dsa.m16;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;

public final class BPlusTree<K extends Comparable<K>, V> {
    private abstract static class Node<K> {
        final List<K> keys = new ArrayList<>();
    }

    private static final class LeafNode<K, V> extends Node<K> {
        final List<V> values = new ArrayList<>();
        LeafNode<K, V> next;
    }

    private static final class InternalNode<K> extends Node<K> {
        final List<Node<K>> children = new ArrayList<>();
    }

    private record SplitResult<K>(K promotedKey, Node<K> rightNode) {}

    private final int maxKeys;
    private final int minKeys;
    private Node<K> root = new LeafNode<>();
    private int size;

    public BPlusTree(int minDegree) {
        if (minDegree < 2) {
            throw new IllegalArgumentException("minDegree minimal 2");
        }
        this.maxKeys = 2 * minDegree - 1;
        this.minKeys = minDegree - 1;
    }

    public int size() {
        return size;
    }

    public int height() {
        if (size == 0) return 0;
        int h = 1;
        Node<K> curr = root;
        while (curr instanceof InternalNode<K> intNode) {
            h++;
            curr = intNode.children.get(0);
        }
        return h;
    }

    public V get(K key) {
        Objects.requireNonNull(key);
        LeafNode<K, V> leaf = findLeaf(key);
        int idx = lowerBound(leaf.keys, key);
        if (idx < leaf.keys.size() && leaf.keys.get(idx).compareTo(key) == 0) {
            return leaf.values.get(idx);
        }
        return null;
    }

    public void put(K key, V value) {
        Objects.requireNonNull(key);
        SplitResult<K> split = insert(root, key, value);
        if (split != null) {
            var newRoot = new InternalNode<K>();
            newRoot.keys.add(split.promotedKey());
            newRoot.children.add(root);
            newRoot.children.add(split.rightNode());
            root = newRoot;
        }
    }

    public boolean remove(K key) {
        Objects.requireNonNull(key);
        boolean removed = remove(root, key);
        if (root instanceof InternalNode<K> intRoot && intRoot.keys.isEmpty()) {
            root = intRoot.children.get(0);
        }
        return removed;
    }

    public List<Map.Entry<K, V>> rangeScan(K minKey, K maxKey) {
        List<Map.Entry<K, V>> result = new ArrayList<>();
        if (minKey.compareTo(maxKey) > 0 || size == 0) return result;
        LeafNode<K, V> leaf = findLeaf(minKey);
        int idx = lowerBound(leaf.keys, minKey);
        while (leaf != null) {
            for (; idx < leaf.keys.size(); idx++) {
                K k = leaf.keys.get(idx);
                if (k.compareTo(maxKey) > 0) return result;
                result.add(Map.entry(k, leaf.values.get(idx)));
            }
            leaf = leaf.next;
            idx = 0;
        }
        return result;
    }

    public void assertInvariants() {
        int[] expectedDepth = new int[]{-1};
        List<LeafNode<K, V>> leaves = new ArrayList<>();
        verify(root, true, 0, expectedDepth, leaves);
        int seen = 0;
        for (int i = 0; i < leaves.size(); i++) {
            seen += leaves.get(i).keys.size();
            if (i + 1 < leaves.size() && leaves.get(i).next != leaves.get(i + 1)) {
                throw new IllegalStateException("Leaf linked chain terputus");
            }
        }
        if (seen != size) {
            throw new IllegalStateException("Size mismatch: " + seen + " != " + size);
        }
    }

    @SuppressWarnings("unchecked")
    private LeafNode<K, V> findLeaf(K key) {
        Node<K> curr = root;
        while (curr instanceof InternalNode<K> intNode) {
            int idx = upperBound(intNode.keys, key);
            curr = intNode.children.get(idx);
        }
        return (LeafNode<K, V>) curr;
    }

    @SuppressWarnings("unchecked")
    private SplitResult<K> insert(Node<K> node, K key, V value) {
        if (node instanceof LeafNode<?, ?> rawLeaf) {
            LeafNode<K, V> leaf = (LeafNode<K, V>) rawLeaf;
            int idx = lowerBound(leaf.keys, key);
            if (idx < leaf.keys.size() && leaf.keys.get(idx).compareTo(key) == 0) {
                leaf.values.set(idx, value);
                return null;
            }
            leaf.keys.add(idx, key);
            leaf.values.add(idx, value);
            size++;
            if (leaf.keys.size() <= maxKeys) return null;

            int mid = leaf.keys.size() / 2;
            var rightLeaf = new LeafNode<K, V>();
            rightLeaf.keys.addAll(leaf.keys.subList(mid, leaf.keys.size()));
            rightLeaf.values.addAll(leaf.values.subList(mid, leaf.values.size()));
            leaf.keys.subList(mid, leaf.keys.size()).clear();
            leaf.values.subList(mid, leaf.values.size()).clear();

            rightLeaf.next = leaf.next;
            leaf.next = rightLeaf;
            return new SplitResult<>(rightLeaf.keys.get(0), rightLeaf);
        }

        InternalNode<K> intNode = (InternalNode<K>) node;
        int childIdx = upperBound(intNode.keys, key);
        SplitResult<K> childSplit = insert(intNode.children.get(childIdx), key, value);
        if (childSplit == null) return null;

        intNode.keys.add(childIdx, childSplit.promotedKey());
        intNode.children.add(childIdx + 1, childSplit.rightNode());
        if (intNode.keys.size() <= maxKeys) return null;

        int midIdx = intNode.keys.size() / 2;
        K promoted = intNode.keys.get(midIdx);
        var rightInt = new InternalNode<K>();
        rightInt.keys.addAll(intNode.keys.subList(midIdx + 1, intNode.keys.size()));
        rightInt.children.addAll(intNode.children.subList(midIdx + 1, intNode.children.size()));
        intNode.keys.subList(midIdx, intNode.keys.size()).clear();
        intNode.children.subList(midIdx + 1, intNode.children.size()).clear();
        return new SplitResult<>(promoted, rightInt);
    }

    @SuppressWarnings("unchecked")
    private boolean remove(Node<K> node, K key) {
        if (node instanceof LeafNode<?, ?> rawLeaf) {
            LeafNode<K, V> leaf = (LeafNode<K, V>) rawLeaf;
            int idx = lowerBound(leaf.keys, key);
            if (idx >= leaf.keys.size() || leaf.keys.get(idx).compareTo(key) != 0) return false;
            leaf.keys.remove(idx);
            leaf.values.remove(idx);
            size--;
            return true;
        }
        InternalNode<K> intNode = (InternalNode<K>) node;
        int childIdx = upperBound(intNode.keys, key);
        if (!remove(intNode.children.get(childIdx), key)) return false;
        if (intNode.children.get(childIdx).keys.size() < minKeys) {
            rebalanceChild(intNode, childIdx);
        }
        return true;
    }

    private void rebalanceChild(InternalNode<K> parent, int childIdx) {
        if (childIdx > 0 && parent.children.get(childIdx - 1).keys.size() > minKeys) {
            borrowFromLeft(parent, childIdx);
        } else if (childIdx + 1 < parent.children.size() && parent.children.get(childIdx + 1).keys.size() > minKeys) {
            borrowFromRight(parent, childIdx);
        } else if (childIdx > 0) {
            mergeChildren(parent, childIdx - 1);
        } else {
            mergeChildren(parent, childIdx);
        }
    }

    @SuppressWarnings("unchecked")
    private void borrowFromLeft(InternalNode<K> parent, int childIdx) {
        Node<K> child = parent.children.get(childIdx);
        Node<K> left = parent.children.get(childIdx - 1);
        if (child instanceof LeafNode<?, ?> rawLc && left instanceof LeafNode<?, ?> rawLl) {
            LeafNode<K, V> lc = (LeafNode<K, V>) rawLc;
            LeafNode<K, V> ll = (LeafNode<K, V>) rawLl;
            int last = ll.keys.size() - 1;
            lc.keys.add(0, ll.keys.remove(last));
            lc.values.add(0, ll.values.remove(last));
            parent.keys.set(childIdx - 1, lc.keys.get(0));
        } else {
            InternalNode<K> ic = (InternalNode<K>) child;
            InternalNode<K> il = (InternalNode<K>) left;
            int lk = il.keys.size() - 1;
            int lch = il.children.size() - 1;
            ic.keys.add(0, parent.keys.get(childIdx - 1));
            ic.children.add(0, il.children.remove(lch));
            parent.keys.set(childIdx - 1, il.keys.remove(lk));
        }
    }

    @SuppressWarnings("unchecked")
    private void borrowFromRight(InternalNode<K> parent, int childIdx) {
        Node<K> child = parent.children.get(childIdx);
        Node<K> right = parent.children.get(childIdx + 1);
        if (child instanceof LeafNode<?, ?> rawLc && right instanceof LeafNode<?, ?> rawLr) {
            LeafNode<K, V> lc = (LeafNode<K, V>) rawLc;
            LeafNode<K, V> lr = (LeafNode<K, V>) rawLr;
            lc.keys.add(lr.keys.remove(0));
            lc.values.add(lr.values.remove(0));
            parent.keys.set(childIdx, lr.keys.get(0));
        } else {
            InternalNode<K> ic = (InternalNode<K>) child;
            InternalNode<K> ir = (InternalNode<K>) right;
            ic.keys.add(parent.keys.get(childIdx));
            ic.children.add(ir.children.remove(0));
            parent.keys.set(childIdx, ir.keys.remove(0));
        }
    }

    @SuppressWarnings("unchecked")
    private void mergeChildren(InternalNode<K> parent, int leftIdx) {
        Node<K> left = parent.children.get(leftIdx);
        Node<K> right = parent.children.get(leftIdx + 1);
        if (left instanceof LeafNode<?, ?> rawLl && right instanceof LeafNode<?, ?> rawLr) {
            LeafNode<K, V> ll = (LeafNode<K, V>) rawLl;
            LeafNode<K, V> lr = (LeafNode<K, V>) rawLr;
            ll.keys.addAll(lr.keys);
            ll.values.addAll(lr.values);
            ll.next = lr.next;
        } else {
            InternalNode<K> il = (InternalNode<K>) left;
            InternalNode<K> ir = (InternalNode<K>) right;
            il.keys.add(parent.keys.get(leftIdx));
            il.keys.addAll(ir.keys);
            il.children.addAll(ir.children);
        }
        parent.keys.remove(leftIdx);
        parent.children.remove(leftIdx + 1);
    }

    private static <K extends Comparable<K>> int lowerBound(List<K> keys, K key) {
        int lo = 0, hi = keys.size();
        while (lo < hi) {
            int mid = lo + ((hi - lo) >>> 1);
            if (keys.get(mid).compareTo(key) < 0) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }

    private static <K extends Comparable<K>> int upperBound(List<K> keys, K key) {
        int lo = 0, hi = keys.size();
        while (lo < hi) {
            int mid = lo + ((hi - lo) >>> 1);
            if (keys.get(mid).compareTo(key) <= 0) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }

    private record Bounds<K>(K min, K max) {}

    @SuppressWarnings("unchecked")
    private Bounds<K> verify(
            Node<K> node,
            boolean isRoot,
            int depth,
            int[] expectedDepth,
            List<LeafNode<K, V>> leaves) {
        if (!isRoot && node.keys.size() < minKeys) {
            throw new IllegalStateException("Underflow BPlusTree");
        }
        if (node.keys.size() > maxKeys) {
            throw new IllegalStateException("Overflow BPlusTree");
        }
        if (node instanceof LeafNode<?, ?> rawLeaf) {
            LeafNode<K, V> leaf = (LeafNode<K, V>) rawLeaf;
            if (expectedDepth[0] == -1) expectedDepth[0] = depth;
            else if (depth != expectedDepth[0])
                throw new IllegalStateException("Kedalaman leaf tidak seragam");
            leaves.add(leaf);
            return leaf.keys.isEmpty() ? null : new Bounds<>(leaf.keys.get(0), leaf.keys.get(leaf.keys.size() - 1));
        }

        InternalNode<K> intNode = (InternalNode<K>) node;
        K min = null, max = null;
        for (int i = 0; i < intNode.children.size(); i++) {
            Bounds<K> b = verify(intNode.children.get(i), false, depth + 1, expectedDepth, leaves);
            if (b == null) throw new IllegalStateException("Child kosong");
            if (min == null) min = b.min();
            max = b.max();
            if (i > 0 && intNode.keys.get(i - 1).compareTo(b.min()) > 0)
                throw new IllegalStateException("Separator > min(right)");
            if (i < intNode.keys.size() && b.max().compareTo(intNode.keys.get(i)) >= 0)
                throw new IllegalStateException("max(left) >= separator");
        }
        return new Bounds<>(min, max);
    }
}
