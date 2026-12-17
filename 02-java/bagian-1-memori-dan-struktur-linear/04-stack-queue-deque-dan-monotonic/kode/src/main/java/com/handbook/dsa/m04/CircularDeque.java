package com.handbook.dsa.m04;

public final class CircularDeque<E> {
    private Object[] buffer;
    private int head;
    private int tail;
    private int size;

    public CircularDeque() {
        this(8);
    }

    public CircularDeque(int minPowerOfTwo) {
        int cap = 8;
        while (cap < minPowerOfTwo) cap <<= 1;
        this.buffer = new Object[cap];
    }

    public int size() { return size; }
    public boolean isEmpty() { return size == 0; }

    public void pushFront(E item) {
        if (size == buffer.length) grow();
        head = (head - 1) & (buffer.length - 1);
        buffer[head] = item;
        size++;
    }

    public void pushBack(E item) {
        if (size == buffer.length) grow();
        buffer[tail] = item;
        tail = (tail + 1) & (buffer.length - 1);
        size++;
    }

    @SuppressWarnings("unchecked")
    public E popFront() {
        if (size == 0) throw new IllegalStateException("Deque kosong.");
        E val = (E) buffer[head];
        buffer[head] = null;
        head = (head + 1) & (buffer.length - 1);
        size--;
        return val;
    }

    @SuppressWarnings("unchecked")
    public E popBack() {
        if (size == 0) throw new IllegalStateException("Deque kosong.");
        tail = (tail - 1) & (buffer.length - 1);
        E val = (E) buffer[tail];
        buffer[tail] = null;
        size--;
        return val;
    }

    @SuppressWarnings("unchecked")
    public E peekFront() {
        if (size == 0) throw new IllegalStateException("Deque kosong.");
        return (E) buffer[head];
    }

    @SuppressWarnings("unchecked")
    public E peekBack() {
        if (size == 0) throw new IllegalStateException("Deque kosong.");
        return (E) buffer[(tail - 1) & (buffer.length - 1)];
    }

    public void assertInvariants() {
        if ((buffer.length & (buffer.length - 1)) != 0) throw new IllegalStateException("Kapasitas bukan pangkat 2.");
        if (size < 0 || size > buffer.length) throw new IllegalStateException("Size invalid.");
        int expectedTail = (head + size) & (buffer.length - 1);
        if (tail != expectedTail) throw new IllegalStateException("Tail tidak konsisten dengan Head + Size.");
    }

    private void grow() {
        int newCap = buffer.length * 2;
        Object[] next = new Object[newCap];
        int firstPart = Math.min(size, buffer.length - head);
        System.arraycopy(buffer, head, next, 0, firstPart);
        if (firstPart < size) {
            System.arraycopy(buffer, 0, next, firstPart, size - firstPart);
        }
        buffer = next;
        head = 0;
        tail = size;
    }
}
