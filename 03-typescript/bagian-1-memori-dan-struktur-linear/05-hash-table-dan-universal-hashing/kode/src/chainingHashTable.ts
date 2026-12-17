import { UniversalHasher } from './universalHasher.js';

interface Entry<V> {
  readonly key: number;
  value: V;
}

/**
 * Hash table dengan Separate Chaining dan Universal Hashing.
 */
export class ChainingHashTable<V> {
  private buckets: Array<Array<Entry<V>>>;
  private count = 0;
  private readonly hasher: UniversalHasher;

  public constructor(initialCapacity = 16, hasher = new UniversalHasher()) {
    let cap = 8;
    while (cap < initialCapacity) {
      cap *= 2;
    }
    this.buckets = Array.from({ length: cap }, () => []);
    this.hasher = hasher;
  }

  public get length(): number {
    return this.count;
  }

  public set(key: number, value: V): void {
    if ((this.count + 1) > this.buckets.length * 0.75) {
      this.rehash(this.buckets.length * 2);
    }
    const idx = this.hasher.hash(key, this.buckets.length);
    const bucket = this.buckets[idx]!;
    for (let i = 0; i < bucket.length; i++) {
      if (bucket[i]!.key === key) {
        bucket[i]!.value = value;
        return;
      }
    }
    bucket.push({ key, value });
    this.count += 1;
  }

  public get(key: number): V | undefined {
    const idx = this.hasher.hash(key, this.buckets.length);
    const bucket = this.buckets[idx]!;
    for (let i = 0; i < bucket.length; i++) {
      if (bucket[i]!.key === key) {
        return bucket[i]!.value;
      }
    }
    return undefined;
  }

  public delete(key: number): boolean {
    const idx = this.hasher.hash(key, this.buckets.length);
    const bucket = this.buckets[idx]!;
    for (let i = 0; i < bucket.length; i++) {
      if (bucket[i]!.key === key) {
        bucket[i] = bucket[bucket.length - 1]!;
        bucket.pop();
        this.count -= 1;
        return true;
      }
    }
    return false;
  }

  public assertInvariants(): void {
    let seen = 0;
    for (let b = 0; b < this.buckets.length; b++) {
      const bucket = this.buckets[b]!;
      for (const entry of bucket) {
        if (this.hasher.hash(entry.key, this.buckets.length) !== b) {
          throw new Error(`Invariant gagal: kunci ${entry.key} berada di bucket salah ${b}`);
        }
        seen += 1;
      }
    }
    if (seen !== this.count) {
      throw new Error(`Invariant gagal: total elemen=${seen}, count=${this.count}`);
    }
  }

  private rehash(newCapacity: number): void {
    const oldBuckets = this.buckets;
    this.buckets = Array.from({ length: newCapacity }, () => []);
    for (const bucket of oldBuckets) {
      for (const entry of bucket) {
        const idx = this.hasher.hash(entry.key, newCapacity);
        this.buckets[idx]!.push(entry);
      }
    }
  }
}
