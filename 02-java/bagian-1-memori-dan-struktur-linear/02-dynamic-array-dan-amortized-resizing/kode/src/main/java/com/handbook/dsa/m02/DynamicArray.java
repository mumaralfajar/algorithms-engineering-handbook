package com.handbook.dsa.m02;

import java.util.Arrays;

/**
 * DynamicArray<E> dengan doubling (2x) dan quarter-shrinking (0.5x saat size <= capacity / 4)
 * untuk menjamin O(1) amortized pushBack dan popBack.
 */
public final class DynamicArray<E> {
    private static final int MIN_CAPACITY = 4;
    private Object[] buffer;
    private int size;
    private long totalElementCopies;
    private long resizeCount;

    public DynamicArray() {
        this(MIN_CAPACITY);
    }

    public DynamicArray(int initialCapacity) {
        int cap = Math.max(MIN_CAPACITY, initialCapacity);
        this.buffer = new Object[cap];
    }

    public int size() { return size; }
    public int capacity() { return buffer.length; }
    public long getTotalElementCopies() { return totalElementCopies; }
    public long getResizeCount() { return resizeCount; }

    @SuppressWarnings("unchecked")
    public E get(int index) {
        if (index < 0 || index >= size) throw new IndexOutOfBoundsException(index);
        return (E) buffer[index];
    }

    public void set(int index, E value) {
        if (index < 0 || index >= size) throw new IndexOutOfBoundsException(index);
        buffer[index] = value;
    }

    public void pushBack(E item) {
        if (size == buffer.length) {
            resize(buffer.length * 2);
        }
        buffer[size++] = item;
    }

    @SuppressWarnings("unchecked")
    public E popBack() {
        if (size == 0) throw new IllegalStateException("Array kosong.");
        E removed = (E) buffer[--size];
        buffer[size] = null; // cegah memory loitering

        if (size <= buffer.length / 4 && buffer.length > MIN_CAPACITY) {
            resize(Math.max(MIN_CAPACITY, buffer.length / 2));
        }
        return removed;
    }

    public void insertAt(int index, E item) {
        if (index < 0 || index > size) throw new IndexOutOfBoundsException(index);
        if (size == buffer.length) {
            resize(buffer.length * 2);
        }
        if (index < size) {
            System.arraycopy(buffer, index, buffer, index + 1, size - index);
            totalElementCopies += size - index;
        }
        buffer[index] = item;
        size++;
    }

    @SuppressWarnings("unchecked")
    public E removeAt(int index) {
        if (index < 0 || index >= size) throw new IndexOutOfBoundsException(index);
        E removed = (E) buffer[index];
        int tail = size - index - 1;
        if (tail > 0) {
            System.arraycopy(buffer, index + 1, buffer, index, tail);
            totalElementCopies += tail;
        }
        buffer[--size] = null;
        if (size <= buffer.length / 4 && buffer.length > MIN_CAPACITY) {
            resize(Math.max(MIN_CAPACITY, buffer.length / 2));
        }
        return removed;
    }

    public void trimToSize() {
        int target = Math.max(MIN_CAPACITY, size);
        if (target < buffer.length) {
            resize(target);
        }
    }

    public void assertInvariants() {
        if (buffer.length < MIN_CAPACITY) {
            throw new IllegalStateException("Capacity < MIN_CAPACITY");
        }
        if (size < 0 || size > buffer.length) {
            throw new IllegalStateException("Size di luar batas.");
        }
        if (buffer.length > MIN_CAPACITY && size * 4 < buffer.length - 3) {
            throw new IllegalStateException("Tabel terlalu kosong tanpa quarter-shrink.");
        }
    }

    private void resize(int newCapacity) {
        buffer = Arrays.copyOf(buffer, newCapacity);
        if (size > 0) {
            totalElementCopies += size;
        }
        resizeCount++;
    }
}
