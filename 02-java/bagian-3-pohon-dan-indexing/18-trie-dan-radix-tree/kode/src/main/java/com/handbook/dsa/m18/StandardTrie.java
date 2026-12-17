package com.handbook.dsa.m18;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

public final class StandardTrie<V> {
    private static final class Node<V> {
        final Map<Character, Node<V>> children = new HashMap<>();
        boolean terminal;
        V value;
    }

    private final Node<V> root = new Node<>();
    private int size;

    public int size() {
        return size;
    }

    public void put(String key, V value) {
        Objects.requireNonNull(key);
        Node<V> curr = root;
        for (int i = 0; i < key.length(); i++) {
            curr = curr.children.computeIfAbsent(key.charAt(i), _ -> new Node<>());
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
        for (int i = 0; i < key.length(); i++) {
            curr = curr.children.get(key.charAt(i));
            if (curr == null) return null;
        }
        return curr.terminal ? curr.value : null;
    }

    public List<Map.Entry<String, V>> startsWith(String prefix) {
        Objects.requireNonNull(prefix);
        Node<V> curr = root;
        for (int i = 0; i < prefix.length(); i++) {
            curr = curr.children.get(prefix.charAt(i));
            if (curr == null) return List.of();
        }
        List<Map.Entry<String, V>> out = new ArrayList<>();
        collect(curr, prefix, out);
        return out;
    }

    private static <V> void collect(Node<V> node, String cur, List<Map.Entry<String, V>> out) {
        if (node.terminal) out.add(Map.entry(cur, node.value));
        var sortedKeys = node.children.keySet().stream().sorted().toList();
        for (char c : sortedKeys) {
            collect(node.children.get(c), cur + c, out);
        }
    }
}
