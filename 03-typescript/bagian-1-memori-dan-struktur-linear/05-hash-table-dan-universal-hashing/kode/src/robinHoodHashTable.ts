import { UniversalHasher } from './universalHasher.js';

interface Slot<V> {
  key: number;
  value: V;
  psl: number; // Probe Sequence Length
}

/**
 * Open Addressing Hash Table dengan Robin Hood Hashing
 * dan Backward-Shift Deletion (tanpa tombstone).
 */
export class RobinHoodHashTable<V> {
  private slots: Array<Slot<V> | undefined>;
  private count = 0;
  private readonly hasher: UniversalHasher;

  public constructor(initialCapacity = 16, hasher = new UniversalHasher(265_443_576, 987_654)) {
    let cap = 8;
    while (cap < initialCapacity) {
      cap *= 2;
    }
    this.slots = new Array<Slot<V> | undefined>(cap);
    this.hasher = hasher;
  }

  public get length(): number {
    return this.count;
  }

  public get capacity(): number {
    return this.slots.length;
  }

  public set(key: number, value: V): void {
    if ((this.count + 1) > this.slots.length * 0.75) {
      this.rehash(this.slots.length * 2);
    }
    this.insertInternal(key, value);
  }

  public get(key: number): V | undefined {
    const mask = this.slots.length - 1;
    let idx = this.hasher.hash(key, this.slots.length);
    let psl = 0;

    while (true) {
      const slot = this.slots[idx];
      if (slot === undefined || psl > slot.psl) {
        return undefined;
      }
      if (slot.key === key) {
        return slot.value;
      }
      idx = (idx + 1) & mask;
      psl += 1;
    }
  }

  public delete(key: number): boolean {
    const cap = this.slots.length;
    const mask = cap - 1;
    let idx = this.hasher.hash(key, cap);
    let psl = 0;

    while (true) {
      const slot = this.slots[idx];
      if (slot === undefined || psl > slot.psl) {
        return false;
      }
      if (slot.key === key) {
        // Backward-shift deletion: tarik slot berikutnya yang memiliki psl > 0
        let curr = idx;
        while (true) {
          const next = (curr + 1) & mask;
          const nextSlot = this.slots[next];
          if (nextSlot === undefined || nextSlot.psl === 0) {
            this.slots[curr] = undefined;
            break;
          }
          nextSlot.psl -= 1;
          this.slots[curr] = nextSlot;
          curr = next;
        }
        this.count -= 1;
        return true;
      }
      idx = (idx + 1) & mask;
      psl += 1;
    }
  }

  public maxProbeDistance(): number {
    let maxPsl = 0;
    for (let i = 0; i < this.slots.length; i++) {
      const slot = this.slots[i];
      if (slot !== undefined && slot.psl > maxPsl) {
        maxPsl = slot.psl;
      }
    }
    return maxPsl;
  }

  public assertInvariants(): void {
    const cap = this.slots.length;
    let seen = 0;
    for (let i = 0; i < cap; i++) {
      const slot = this.slots[i];
      if (slot === undefined) {
        continue;
      }
      const home = this.hasher.hash(slot.key, cap);
      const expectedPsl = (i - home + cap) & (cap - 1);
      if (slot.psl !== expectedPsl) {
        throw new Error(
          `Invariant gagal di slot ${i}: psl=${slot.psl}, diharapkan=${expectedPsl}`
        );
      }
      seen += 1;
    }
    if (seen !== this.count) {
      throw new Error(`Invariant gagal: seen=${seen}, count=${this.count}`);
    }
  }

  private insertInternal(key: number, value: V): void {
    const mask = this.slots.length - 1;
    let idx = this.hasher.hash(key, this.slots.length);
    let incoming: Slot<V> = { key, value, psl: 0 };

    while (true) {
      const existing = this.slots[idx];
      if (existing === undefined) {
        this.slots[idx] = incoming;
        this.count += 1;
        return;
      }
      if (existing.key === incoming.key) {
        existing.value = incoming.value;
        return;
      }
      if (incoming.psl > existing.psl) {
        this.slots[idx] = incoming;
        incoming = existing;
      }
      idx = (idx + 1) & mask;
      incoming.psl += 1;
    }
  }

  private rehash(newCapacity: number): void {
    const oldSlots = this.slots;
    this.slots = new Array<Slot<V> | undefined>(newCapacity);
    this.count = 0;
    for (const slot of oldSlots) {
      if (slot !== undefined) {
        this.insertInternal(slot.key, slot.value);
      }
    }
  }
}
