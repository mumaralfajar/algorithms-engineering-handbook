package com.handbook.dsa.m18;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

public final class RadixTree<V> {
    private static final class Node<V> {
        String edge;
        final Map<Character, Node<V>> children = new HashMap<>();
        boolean terminal;
        V value;

        Node(String edge) {
            this.edge = edge;
        }
    }

    private final Node<V> root = new Node<>("");
    private int size;

    public int size() {
        return size;
    }

    public void put(String key, V value) {
        Objects.requireNonNull(key);
        Node<V> curr = root;
        int offset = 0;

        while (offset < key.length()) {
            char first = key.charAt(offset);
            Node<V> child = curr.children.get(first);
            if (child == null) {
                var leaf = new Node<V>(key.substring(offset));
                leaf.terminal = true;
                leaf.value = value;
                curr.children.put(first, leaf);
                size++;
                return;
            }
            int common = commonPrefixLength(key, offset, child.edge);
            if (common < child.edge.length()) {
                var splitNode = new Node<V>(child.edge.substring(0, common));
                child.edge = child.edge.substring(common);
                splitNode.children.put(child.edge.charAt(0), child);
                curr.children.put(first, splitNode);
                curr = splitNode;
                offset += common;
            } else {
                curr = child;
                offset += common;
            }
        }

        if (!curr.terminal) {
            curr.terminal = true;
            size++;
        }
        curr.value = value;
    }

    public V get(String key) {
        Objects.requireNonNull(key);
        Node<V> curr = root;
        int offset = 0;
        while (offset < key.length()) {
            Node<V> child = curr.children.get(key.charAt(offset));
            if (child == null) return null;
            int common = commonPrefixLength(key, offset, child.edge);
            if (common < child.edge.length()) return null;
            curr = child;
            offset += common;
        }
        return curr.terminal ? curr.value : null;
    }

    public boolean remove(String key) {
        Objects.requireNonNull(key);
        boolean[] removed = new boolean[1];
        remove(root, key, 0, removed);
        return removed[0];
    }

    public List<Map.Entry<String, V>> startsWith(String prefix) {
        Objects.requireNonNull(prefix);
        Node<V> curr = root;
        int offset = 0;
        var built = new StringBuilder();
        while (offset < prefix.length()) {
            Node<V> child = curr.children.get(prefix.charAt(offset));
            if (child == null) return List.of();
            int common = commonPrefixLength(prefix, offset, child.edge);
            built.append(child.edge);
            if (common < child.edge.length()) {
                if (offset + common == prefix.length()) {
                    curr = child;
                    break;
                }
                return List.of();
            }
            curr = child;
            offset += common;
        }
        List<Map.Entry<String, V>> out = new ArrayList<>();
        collect(curr, built.toString(), out);
        return out;
    }

    public void assertInvariants() {
        int counted = verify(root, true);
        if (counted != size) {
            throw new IllegalStateException("Size mismatch: " + counted + " != " + size);
        }
    }

    private boolean remove(Node<V> node, String key, int offset, boolean[] removed) {
        if (offset == key.length()) {
            if (!node.terminal) return false;
            node.terminal = false;
            node.value = null;
            removed[0] = true;
            size--;
            return true;
        }
        char first = key.charAt(offset);
        Node<V> child = node.children.get(first);
        if (child == null) return false;
        int common = commonPrefixLength(key, offset, child.edge);
        if (common < child.edge.length()) return false;
        if (!remove(child, key, offset + common, removed)) return false;

        if (!child.terminal && child.children.isEmpty()) {
            node.children.remove(first);
        } else if (!child.terminal && child.children.size() == 1) {
            Node<V> onlyChild = child.children.values().iterator().next();
            onlyChild.edge = child.edge + onlyChild.edge;
            node.children.put(first, onlyChild);
        }
        return true;
    }

    private static int commonPrefixLength(String key, int offset, String edge) {
        int max = Math.min(key.length() - offset, edge.length());
        int i = 0;
        while (i < max && key.charAt(offset + i) == edge.charAt(i)) i++;
        return i;
    }

    private static <V> void collect(Node<V> node, String cur, List<Map.Entry<String, V>> out) {
        if (node.terminal) out.add(Map.entry(cur, node.value));
        var sortedKeys = node.children.keySet().stream().sorted().toList();
        for (char c : sortedKeys) {
            Node<V> ch = node.children.get(c);
            collect(ch, cur + ch.edge, out);
        }
    }

    private int verify(Node<V> node, boolean isRoot) {
        if (!isRoot) {
            if (node.edge.isEmpty()) throw new IllegalStateException("Edge non-root kosong");
            if (!node.terminal && node.children.size() <= 1) {
                throw new IllegalStateException("Node non-terminal harus punya >= 2 anak");
            }
        }
        int sum = node.terminal ? 1 : 0;
        for (var e : node.children.entrySet()) {
            if (e.getValue().edge.charAt(0) != e.getKey()) {
                throw new IllegalStateException("Kunci map tidak cocok dengan edge");
            }
            sum += verify(e.getValue(), false);
        }
        return sum;
    }
}
