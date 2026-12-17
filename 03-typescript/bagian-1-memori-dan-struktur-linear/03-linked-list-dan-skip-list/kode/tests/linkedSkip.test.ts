import { describe, expect, it } from 'vitest';
import { findCycleStart, type SinglyNode } from '../src/cycleDetection.js';
import { DoublyLinkedList } from '../src/doublyLinkedList.js';
import { SkipList } from '../src/skipList.js';

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('DoublyLinkedList, SkipList & Floyd Cycle Detection', () => {
  it('DoublyLinkedList menjaga invariant sentinel dan urutan elemen', () => {
    const list = new DoublyLinkedList<string>();
    const n1 = list.pushLast('b');
    list.pushFirst('a');
    list.pushLast('c');
    list.assertInvariants();
    expect(list.toArray()).toEqual(['a', 'b', 'c']);

    expect(list.removeNode(n1)).toBe('b');
    expect(list.popFirst()).toBe('a');
    expect(list.popLast()).toBe('c');
    expect(list.length).toBe(0);
    list.assertInvariants();
    expect(() => list.popFirst()).toThrow(RangeError);
  });

  it('SkipList lolos fuzz differential oracle 3.000 operasi terhadap Map', () => {
    const rng = createRng(202603);
    const skip = new SkipList<number, number>((a, b) => a - b, { seed: 42 });
    const oracle = new Map<number, number>();

    for (let step = 0; step < 3000; step++) {
      const key = Math.floor(rng() * 500);
      const op = rng();
      if (op < 0.5) {
        const val = Math.floor(rng() * 10_000);
        skip.set(key, val);
        oracle.set(key, val);
      } else if (op < 0.75) {
        expect(skip.delete(key)).toBe(oracle.delete(key));
      } else {
        expect(skip.get(key)).toBe(oracle.get(key));
      }

      if (step % 300 === 0) {
        skip.assertInvariants();
        expect(skip.length).toBe(oracle.size);
      }
    }

    skip.assertInvariants();
    for (const [k, v] of oracle) {
      expect(skip.get(k)).toBe(v);
    }
  });

  it('SkipList menjaga rata-rata langkah pencarian logaritmik pada n = 2.000', () => {
    const n = 2000;
    const skip = new SkipList<number, number>((a, b) => a - b, { seed: 1337 });
    for (let i = 0; i < n; i++) {
      skip.set(i * 3, i);
    }
    let totalSteps = 0;
    for (let i = 0; i < n; i++) {
      totalSteps += skip.searchSteps(i * 3);
    }
    const avgSteps = totalSteps / n;
    // Ekspektasi O(log2 n) ~ 11; batas aman jauh di bawah pertumbuhan linear
    expect(avgSteps).toBeLessThan(40);
  });

  it('Floyd Cycle Detection menemukan awal siklus atau null secara tepat', () => {
    expect(findCycleStart(null)).toBeNull();

    const a: SinglyNode<number> = { value: 1, next: null };
    const b: SinglyNode<number> = { value: 2, next: null };
    const c: SinglyNode<number> = { value: 3, next: null };
    const d: SinglyNode<number> = { value: 4, next: null };
    a.next = b;
    b.next = c;
    c.next = d;

    expect(findCycleStart(a)).toBeNull();

    // Siklus masuk di node b
    d.next = b;
    expect(findCycleStart(a)).toBe(b);

    // Self-loop di head
    const self: SinglyNode<number> = { value: 99, next: null };
    self.next = self;
    expect(findCycleStart(self)).toBe(self);
  });
});
