package com.handbook.dsa.m03;

public final class DoublyLinkedList<E> {
    public static final class Node<E> {
        private E value;
        private Node<E> prev;
        private Node<E> next;

        Node(E value) { this.value = value; }
        public E getValue() { return value; }
    }

    private final Node<E> head = new Node<>(null);
    private final Node<E> tail = new Node<>(null);
    private int size;

    public DoublyLinkedList() {
        head.next = tail;
        tail.prev = head;
    }

    public int size() { return size; }

    public Node<E> addFirst(E value) { return insertBetween(head, head.next, value); }
    public Node<E> addLast(E value) { return insertBetween(tail.prev, tail, value); }

    public void moveToFront(Node<E> node) {
        unlink(node);
        node.prev = head;
        node.next = head.next;
        head.next.prev = node;
        head.next = node;
        size++;
    }

    public E remove(Node<E> node) {
        if (node == head || node == tail) throw new IllegalArgumentException("Tidak boleh menghapus sentinel.");
        unlink(node);
        return node.value;
    }

    public E removeLast() {
        if (size == 0) throw new IllegalStateException("List kosong.");
        return remove(tail.prev);
    }

    public void assertInvariants() {
        if (head.prev != null || tail.next != null) {
            throw new IllegalStateException("Sentinel rusak.");
        }
        int walked = 0;
        Node<E> prev = head;
        Node<E> curr = head.next;
        while (curr != null && curr != tail) {
            if (curr.prev != prev) throw new IllegalStateException("Pointer prev rusak.");
            walked++;
            prev = curr;
            curr = curr.next;
            if (walked > size + 1) throw new IllegalStateException("Siklus terdeteksi.");
        }
        if (curr != tail || tail.prev != prev || walked != size) {
            throw new IllegalStateException("Jumlah node tidak sinkron dengan size.");
        }
    }

    private Node<E> insertBetween(Node<E> left, Node<E> right, E value) {
        Node<E> node = new Node<>(value);
        node.prev = left;
        node.next = right;
        left.next = node;
        right.prev = node;
        size++;
        return node;
    }

    private void unlink(Node<E> node) {
        node.prev.next = node.next;
        node.next.prev = node.prev;
        node.prev = null;
        node.next = null;
        size--;
    }
}
