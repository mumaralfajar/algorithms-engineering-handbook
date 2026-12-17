const FNV_OFFSET = 0xcbf29ce484222325n;
const FNV_PRIME = 0x100000001b3n;

function hash64(text: string): bigint {
  let h = FNV_OFFSET;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    h = BigInt.asUintN(64, (h ^ BigInt(c & 0xff)) * FNV_PRIME);
    h = BigInt.asUintN(64, (h ^ BigInt((c >> 8) & 0xff)) * FNV_PRIME);
  }
  h = BigInt.asUintN(64, h + 0x9e3779b97f4a7c15n);
  h = BigInt.asUintN(64, (h ^ (h >> 30n)) * 0xbf58476d1ce4e5b9n);
  h = BigInt.asUintN(64, (h ^ (h >> 27n)) * 0x94d049bb133111ebn);
  return BigInt.asUintN(64, h ^ (h >> 31n));
}

export class ConsistentHashRing {
  private readonly virtualNodes: number;
  private readonly physicalNodes = new Set<string>();
  private ring: { hash: bigint; node: string }[] = [];

  public constructor(virtualNodesPerPhysical = 128) {
    if (!Number.isInteger(virtualNodesPerPhysical) || virtualNodesPerPhysical <= 0) {
      throw new RangeError('virtualNodesPerPhysical harus > 0');
    }
    this.virtualNodes = virtualNodesPerPhysical;
  }

  public addNode(nodeId: string): void {
    if (this.physicalNodes.has(nodeId)) return;
    this.physicalNodes.add(nodeId);
    this.rebuildRing();
  }

  public removeNode(nodeId: string): void {
    if (!this.physicalNodes.delete(nodeId)) return;
    this.rebuildRing();
  }

  public getNode(key: string): string {
    if (this.ring.length === 0) throw new Error('Hash ring kosong.');
    const h = hash64(key);
    let lo = 0;
    let hi = this.ring.length;
    while (lo < hi) {
      const mid = lo + ((hi - lo) >>> 1);
      if (this.ring[mid]!.hash < h) lo = mid + 1;
      else hi = mid;
    }
    const idx = lo === this.ring.length ? 0 : lo;
    return this.ring[idx]!.node;
  }

  private rebuildRing(): void {
    const entries: { hash: bigint; node: string }[] = [];
    for (const node of this.physicalNodes) {
      for (let v = 0; v < this.virtualNodes; v++) {
        entries.push({ hash: hash64(`${node}#vnode-${v}`), node });
      }
    }
    entries.sort((a, b) =>
      a.hash !== b.hash ? (a.hash < b.hash ? -1 : 1) : a.node < b.node ? -1 : a.node > b.node ? 1 : 0
    );
    this.ring = entries;
  }
}

class SstBloomFilter {
  private readonly bits: Uint32Array;
  private readonly bitCount: number;
  private readonly hashCount: number;

  public constructor(expectedItems: number, fpr = 0.01) {
    const ln2 = Math.LN2;
    const m = Math.max(
      64,
      Math.ceil((-Math.max(1, expectedItems) * Math.log(fpr)) / (ln2 * ln2))
    );
    this.bitCount = m;
    this.hashCount = Math.max(1, Math.round((m / Math.max(1, expectedItems)) * ln2));
    this.bits = new Uint32Array(Math.ceil(m / 32));
  }

  public add(key: string): void {
    const h1 = hash64(key);
    const h2 = hash64(`s2:${key}`) | 1n;
    const mod = BigInt(this.bitCount);
    for (let i = 0; i < this.hashCount; i++) {
      const bit = Number(BigInt.asUintN(64, h1 + BigInt(i) * h2) % mod);
      const word = bit >>> 5;
      this.bits[word] = this.bits[word]! | (1 << (bit & 31));
    }
  }

  public mightContain(key: string): boolean {
    const h1 = hash64(key);
    const h2 = hash64(`s2:${key}`) | 1n;
    const mod = BigInt(this.bitCount);
    for (let i = 0; i < this.hashCount; i++) {
      const bit = Number(BigInt.asUintN(64, h1 + BigInt(i) * h2) % mod);
      const word = bit >>> 5;
      if ((this.bits[word]! & (1 << (bit & 31))) === 0) return false;
    }
    return true;
  }
}

export class ImmutableSstRun {
  private readonly keys: string[];
  private readonly values: (string | null)[];
  private readonly bloom: SstBloomFilter;

  public constructor(sortedEntries: readonly [string, string | null][]) {
    this.keys = sortedEntries.map(([k]) => k);
    this.values = sortedEntries.map(([, v]) => v);
    this.bloom = new SstBloomFilter(sortedEntries.length);
    for (const k of this.keys) this.bloom.add(k);
  }

  public mayContain(key: string): boolean {
    return this.bloom.mightContain(key);
  }

  public lookupExact(key: string): { found: boolean; value: string | null } {
    let lo = 0;
    let hi = this.keys.length;
    while (lo < hi) {
      const mid = lo + ((hi - lo) >>> 1);
      const mk = this.keys[mid]!;
      if (mk < key) lo = mid + 1;
      else hi = mid;
    }
    if (lo < this.keys.length && this.keys[lo] === key) {
      return { found: true, value: this.values[lo]! };
    }
    return { found: false, value: null };
  }
}

export class MiniLsmWithBloom {
  private readonly memTable = new Map<string, string | null>();
  private readonly runs: ImmutableSstRun[] = [];
  private readonly flushThreshold: number;
  public bloomFilterSkips = 0;
  public sstScans = 0;

  public constructor(flushThreshold = 16) {
    if (!Number.isInteger(flushThreshold) || flushThreshold < 2) {
      throw new RangeError('flushThreshold harus >= 2');
    }
    this.flushThreshold = flushThreshold;
  }

  public get runCount(): number {
    return this.runs.length;
  }

  public put(key: string, value: string): void {
    this.memTable.set(key, value);
    if (this.memTable.size >= this.flushThreshold) this.flush();
  }

  public delete(key: string): void {
    this.memTable.set(key, null);
    if (this.memTable.size >= this.flushThreshold) this.flush();
  }

  public flush(): void {
    if (this.memTable.size === 0) return;
    const sorted = Array.from(this.memTable.entries()).sort(([a], [b]) =>
      a < b ? -1 : a > b ? 1 : 0
    );
    this.runs.push(new ImmutableSstRun(sorted));
    this.memTable.clear();
  }

  public get(key: string): string | null {
    if (this.memTable.has(key)) {
      return this.memTable.get(key)!;
    }
    for (let i = this.runs.length - 1; i >= 0; i--) {
      const run = this.runs[i]!;
      if (!run.mayContain(key)) {
        this.bloomFilterSkips++;
        continue;
      }
      this.sstScans++;
      const res = run.lookupExact(key);
      if (res.found) return res.value;
    }
    return null;
  }
}
