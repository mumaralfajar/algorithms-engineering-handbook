class SkipNode<K, V> {
  public readonly key: K;
  public value: V;
  public readonly forward: Array<SkipNode<K, V> | null>;

  public constructor(key: K, value: V, level: number) {
    this.key = key;
    this.value = value;
    this.forward = new Array<SkipNode<K, V> | null>(level + 1).fill(null);
  }
}

/**
 * SkipList<K, V> probabilistik (p = 0.5) dengan PRNG deterministik Mulberry32
 * agar eksperimen dan uji invariant selalu reproducible.
 */
export class SkipList<K, V> {
  private readonly maxLevel: number;
  private readonly compare: (a: K, b: K) => number;
  private readonly head: SkipNode<K, V>;
  private level = 0;
  private count = 0;
  private rngState: number;

  public constructor(
    compare: (a: K, b: K) => number,
    options: { maxLevel?: number; seed?: number } = {}
  ) {
    this.maxLevel = options.maxLevel ?? 16;
    this.compare = compare;
    this.rngState = (options.seed ?? 0x9e3779b9) >>> 0;
    this.head = new SkipNode<K, V>(undefined as K, undefined as V, this.maxLevel);
  }

  public get length(): number {
    return this.count;
  }

  public get(key: K): V | undefined {
    let curr = this.head;
    for (let lvl = this.level; lvl >= 0; lvl--) {
      while (curr.forward[lvl] !== null && this.compare(curr.forward[lvl]!.key, key) < 0) {
        curr = curr.forward[lvl]!;
      }
    }
    const candidate = curr.forward[0];
    if (candidate !== null && candidate !== undefined && this.compare(candidate.key, key) === 0) {
      return candidate.value;
    }
    return undefined;
  }

  public searchSteps(key: K): number {
    let steps = 0;
    let curr = this.head;
    for (let lvl = this.level; lvl >= 0; lvl--) {
      while (curr.forward[lvl] !== null && this.compare(curr.forward[lvl]!.key, key) < 0) {
        curr = curr.forward[lvl]!;
        steps += 1;
      }
      steps += 1;
    }
    return steps;
  }

  public set(key: K, value: V): void {
    const update = new Array<SkipNode<K, V>>(this.maxLevel + 1);
    let curr = this.head;

    for (let lvl = this.level; lvl >= 0; lvl--) {
      while (curr.forward[lvl] !== null && this.compare(curr.forward[lvl]!.key, key) < 0) {
        curr = curr.forward[lvl]!;
      }
      update[lvl] = curr;
    }

    const existing = curr.forward[0];
    if (existing !== null && existing !== undefined && this.compare(existing.key, key) === 0) {
      existing.value = value;
      return;
    }

    const newLevel = this.randomLevel();
    if (newLevel > this.level) {
      for (let lvl = this.level + 1; lvl <= newLevel; lvl++) {
        update[lvl] = this.head;
      }
      this.level = newLevel;
    }

    const node = new SkipNode<K, V>(key, value, newLevel);
    for (let lvl = 0; lvl <= newLevel; lvl++) {
      node.forward[lvl] = update[lvl]!.forward[lvl] ?? null;
      update[lvl]!.forward[lvl] = node;
    }
    this.count += 1;
  }

  public delete(key: K): boolean {
    const update = new Array<SkipNode<K, V>>(this.maxLevel + 1);
    let curr = this.head;

    for (let lvl = this.level; lvl >= 0; lvl--) {
      while (curr.forward[lvl] !== null && this.compare(curr.forward[lvl]!.key, key) < 0) {
        curr = curr.forward[lvl]!;
      }
      update[lvl] = curr;
    }

    const target = curr.forward[0];
    if (target === null || target === undefined || this.compare(target.key, key) !== 0) {
      return false;
    }

    for (let lvl = 0; lvl <= this.level; lvl++) {
      if (update[lvl]!.forward[lvl] !== target) {
        break;
      }
      update[lvl]!.forward[lvl] = target.forward[lvl] ?? null;
    }

    while (this.level > 0 && this.head.forward[this.level] === null) {
      this.level -= 1;
    }
    this.count -= 1;
    return true;
  }

  public assertInvariants(): void {
    let seen = 0;
    let prevKey: K | undefined;
    let curr = this.head.forward[0] ?? null;
    while (curr !== null) {
      if (prevKey !== undefined && this.compare(prevKey, curr.key) >= 0) {
        throw new Error('Invariant gagal: level 0 SkipList tidak terurut ketat');
      }
      prevKey = curr.key;
      curr = curr.forward[0] ?? null;
      seen += 1;
    }
    if (seen !== this.count) {
      throw new Error(`Invariant gagal: jumlah node=${seen}, count=${this.count}`);
    }

    for (let lvl = 1; lvl <= this.level; lvl++) {
      let c = this.head.forward[lvl] ?? null;
      let p: K | undefined;
      while (c !== null) {
        if (p !== undefined && this.compare(p, c.key) >= 0) {
          throw new Error(`Invariant gagal: level ${lvl} tidak terurut ketat`);
        }
        if (this.get(c.key) === undefined) {
          throw new Error(`Invariant gagal: node level ${lvl} tidak ditemukan pada level 0`);
        }
        p = c.key;
        c = c.forward[lvl] ?? null;
      }
    }
  }

  private randomLevel(): number {
    let lvl = 0;
    while (lvl < this.maxLevel && this.nextRandomBit() === 1) {
      lvl += 1;
    }
    return lvl;
  }

  private nextRandomBit(): number {
    this.rngState = (this.rngState + 0x6d2b79f5) >>> 0;
    let t = Math.imul(this.rngState ^ (this.rngState >>> 15), 1 | this.rngState);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    const out = (t ^ (t >>> 14)) >>> 0;
    return out & 1;
  }
}
