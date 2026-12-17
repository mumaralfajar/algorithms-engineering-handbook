export interface Interval {
  readonly id: number;
  readonly start: number;
  readonly end: number;
}

export interface DeadlineJob {
  readonly id: number;
  readonly deadline: number;
  readonly profit: number;
}

export interface JobScheduleResult {
  readonly totalProfit: number;
  readonly scheduled: DeadlineJob[];
}

/**
 * Interval Scheduling: memilih himpunan interval saling lepas terbanyak
 * dengan strategi Earliest Finish Time dalam O(n log n).
 */
export function maxNonOverlappingIntervals(intervals: readonly Interval[]): Interval[] {
  const sorted = [...intervals].sort((a, b) =>
    a.end !== b.end ? a.end - b.end : a.start - b.start
  );

  const selected: Interval[] = [];
  let lastEnd = Number.NEGATIVE_INFINITY;
  for (const iv of sorted) {
    if (iv.start > iv.end) {
      throw new RangeError(`Interval ${iv.id} memiliki start > end.`);
    }
    if (iv.start >= lastEnd) {
      selected.push(iv);
      lastEnd = iv.end;
    }
  }
  return selected;
}

interface HuffmanNode {
  readonly freq: number;
  readonly symbol: string | null;
  readonly left: HuffmanNode | null;
  readonly right: HuffmanNode | null;
}

class MinHuffmanHeap {
  private readonly items: HuffmanNode[] = [];

  public get size(): number {
    return this.items.length;
  }

  public push(node: HuffmanNode): void {
    this.items.push(node);
    let idx = this.items.length - 1;
    while (idx > 0) {
      const parent = (idx - 1) >> 1;
      if (this.items[parent]!.freq <= this.items[idx]!.freq) {
        break;
      }
      [this.items[parent], this.items[idx]] = [this.items[idx]!, this.items[parent]!];
      idx = parent;
    }
  }

  public pop(): HuffmanNode {
    const top = this.items[0]!;
    const last = this.items.pop()!;
    if (this.items.length > 0) {
      this.items[0] = last;
      let idx = 0;
      const n = this.items.length;
      while (true) {
        const left = 2 * idx + 1;
        const right = left + 1;
        let smallest = idx;
        if (left < n && this.items[left]!.freq < this.items[smallest]!.freq) {
          smallest = left;
        }
        if (right < n && this.items[right]!.freq < this.items[smallest]!.freq) {
          smallest = right;
        }
        if (smallest === idx) {
          break;
        }
        [this.items[idx], this.items[smallest]] = [this.items[smallest]!, this.items[idx]!];
        idx = smallest;
      }
    }
    return top;
  }
}

/**
 * Membangun kode prefix-free Huffman optimal dari peta frekuensi simbol.
 */
export function buildHuffmanCodes(frequencies: ReadonlyMap<string, number>): Map<string, string> {
  if (frequencies.size === 0) {
    return new Map();
  }

  const heap = new MinHuffmanHeap();
  for (const [symbol, freq] of frequencies) {
    if (freq <= 0) {
      throw new RangeError(`Frekuensi simbol "${symbol}" harus positif.`);
    }
    heap.push({ freq, symbol, left: null, right: null });
  }

  if (heap.size === 1) {
    const only = heap.pop();
    return new Map([[only.symbol!, '0']]);
  }

  while (heap.size > 1) {
    const left = heap.pop();
    const right = heap.pop();
    heap.push({
      freq: left.freq + right.freq,
      symbol: null,
      left,
      right,
    });
  }

  const root = heap.pop();
  const codes = new Map<string, string>();
  const traverse = (node: HuffmanNode, prefix: string): void => {
    if (node.symbol !== null) {
      codes.set(node.symbol, prefix);
      return;
    }
    if (node.left !== null) {
      traverse(node.left, `${prefix}0`);
    }
    if (node.right !== null) {
      traverse(node.right, `${prefix}1`);
    }
  };
  traverse(root, '');
  return codes;
}

export function encodeHuffman(text: string, codes: ReadonlyMap<string, string>): string {
  let out = '';
  for (const ch of text) {
    const code = codes.get(ch);
    if (code === undefined) {
      throw new Error(`Simbol "${ch}" tidak ada di tabel kode Huffman.`);
    }
    out += code;
  }
  return out;
}

export function decodeHuffman(bits: string, codes: ReadonlyMap<string, string>): string {
  const reverse = new Map<string, string>();
  for (const [symbol, code] of codes) {
    reverse.set(code, symbol);
  }

  let out = '';
  let buffer = '';
  for (let i = 0; i < bits.length; i++) {
    buffer += bits[i]!;
    const symbol = reverse.get(buffer);
    if (symbol !== undefined) {
      out += symbol;
      buffer = '';
    }
  }
  if (buffer.length > 0) {
    throw new Error('Bit stream Huffman berakhir tidak valid.');
  }
  return out;
}

/**
 * Unit-time Job Scheduling with Deadlines (struktur matroid) dalam O(n log n)
 * menggunakan Disjoint Set Union (path compression) untuk mencari slot kosong <= d.
 */
export function scheduleJobsWithDeadlines(jobs: readonly DeadlineJob[]): JobScheduleResult {
  if (jobs.length === 0) {
    return { totalProfit: 0, scheduled: [] };
  }

  let maxDeadline = 0;
  for (const job of jobs) {
    if (job.deadline > maxDeadline) {
      maxDeadline = job.deadline;
    }
  }
  const slotCap = Math.min(maxDeadline, jobs.length);
  const parent = new Int32Array(slotCap + 1);
  for (let i = 0; i <= slotCap; i++) {
    parent[i] = i;
  }

  const findSlot = (s: number): number => {
    let root = s;
    while (parent[root] !== root) {
      root = parent[root]!;
    }
    let cur = s;
    while (cur !== root) {
      const nxt = parent[cur]!;
      parent[cur] = root;
      cur = nxt;
    }
    return root;
  };

  const sorted = [...jobs].sort((a, b) =>
    b.profit !== a.profit ? b.profit - a.profit : a.id - b.id
  );

  let totalProfit = 0;
  const scheduled: DeadlineJob[] = [];
  for (const job of sorted) {
    const d = Math.min(job.deadline, slotCap);
    if (d <= 0) {
      continue;
    }
    const available = findSlot(d);
    if (available > 0) {
      parent[available] = findSlot(available - 1);
      totalProfit += job.profit;
      scheduled.push(job);
    }
  }

  return { totalProfit, scheduled };
}
