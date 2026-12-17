import * as fs from 'node:fs';
import * as fsp from 'node:fs/promises';
import * as os from 'node:os';
import * as path from 'node:path';
import * as readline from 'node:readline';

interface HeapItem<T> {
  value: number;
  payload: T;
}

class SimpleMinHeap<T> {
  private readonly items: Array<HeapItem<T>> = [];

  public get length(): number {
    return this.items.length;
  }

  public push(value: number, payload: T): void {
    this.items.push({ value, payload });
    let idx = this.items.length - 1;
    while (idx > 0) {
      const parent = (idx - 1) >>> 1;
      if (this.items[parent]!.value <= this.items[idx]!.value) {
        break;
      }
      const tmp = this.items[parent]!;
      this.items[parent] = this.items[idx]!;
      this.items[idx] = tmp;
      idx = parent;
    }
  }

  public pop(): HeapItem<T> {
    const min = this.items[0]!;
    const last = this.items.pop()!;
    if (this.items.length > 0) {
      this.items[0] = last;
      let idx = 0;
      const n = this.items.length;
      while (true) {
        const left = idx * 2 + 1;
        if (left >= n) break;
        let best = left;
        const right = left + 1;
        if (right < n && this.items[right]!.value < this.items[left]!.value) {
          best = right;
        }
        if (this.items[idx]!.value <= this.items[best]!.value) break;
        const tmp = this.items[idx]!;
        this.items[idx] = this.items[best]!;
        this.items[best] = tmp;
        idx = best;
      }
    }
    return min;
  }
}

/**
 * Menggabungkan K array terurut menjadi satu array terurut dalam O(N log K).
 */
export function kWayMergeArrays(runs: readonly (readonly number[])[]): number[] {
  const heap = new SimpleMinHeap<{ runIdx: number; elemIdx: number }>();
  let totalLen = 0;
  for (let r = 0; r < runs.length; r++) {
    const run = runs[r]!;
    totalLen += run.length;
    if (run.length > 0) {
      heap.push(run[0]!, { runIdx: r, elemIdx: 0 });
    }
  }

  const out = new Array<number>(totalLen);
  let pos = 0;
  while (heap.length > 0) {
    const min = heap.pop();
    out[pos++] = min.value;
    const nextIdx = min.payload.elemIdx + 1;
    const run = runs[min.payload.runIdx]!;
    if (nextIdx < run.length) {
      heap.push(run[nextIdx]!, { runIdx: min.payload.runIdx, elemIdx: nextIdx });
    }
  }
  return out;
}

/**
 * Replacement Selection dengan batas memori M:
 * menghasilkan run terurut dengan panjang ekspektasi ~2M pada input acak.
 */
export function replacementSelection(input: readonly number[], memoryLimit: number): number[][] {
  if (!Number.isInteger(memoryLimit) || memoryLimit < 1) {
    throw new RangeError('memoryLimit harus bilangan bulat >= 1');
  }
  if (input.length === 0) {
    return [];
  }

  const activeHeap = new SimpleMinHeap<null>();
  let i = 0;
  while (i < input.length && i < memoryLimit) {
    activeHeap.push(input[i]!, null);
    i += 1;
  }

  const runs: number[][] = [];
  let frozen: number[] = [];

  while (activeHeap.length > 0 || frozen.length > 0) {
    if (activeHeap.length === 0) {
      for (const v of frozen) {
        activeHeap.push(v, null);
      }
      frozen = [];
    }

    const currentRun: number[] = [];
    while (activeHeap.length > 0) {
      const minVal = activeHeap.pop().value;
      currentRun.push(minVal);
      if (i < input.length) {
        const nextVal = input[i++]!;
        if (nextVal >= minVal) {
          activeHeap.push(nextVal, null);
        } else {
          frozen.push(nextVal);
        }
      }
    }
    runs.push(currentRun);
  }

  return runs;
}

async function writeChunkFile(filePath: string, values: number[]): Promise<void> {
  values.sort((a, b) => a - b);
  const content = values.map((v) => String(v)).join('\n') + '\n';
  await fsp.writeFile(filePath, content, 'utf8');
}

async function closeStreamAndReader(
  rl: readline.Interface,
  stream: fs.ReadStream
): Promise<void> {
  rl.close();
  if (!stream.destroyed) {
    stream.destroy();
  }
}

/**
 * External Merge Sort berbasis stream Node.js (satu integer per baris).
 * Membaca chunk berukuran maksimal chunkSize ke memori, mengurutkannya ke file sementara,
 * lalu menggabungkan seluruh run dengan K-Way Merge Min-Heap ke outputPath.
 */
export async function externalSortFile(
  inputPath: string,
  outputPath: string,
  chunkSize: number
): Promise<void> {
  if (!Number.isInteger(chunkSize) || chunkSize < 1) {
    throw new RangeError('chunkSize harus bilangan bulat >= 1');
  }

  const tempDir = await fsp.mkdtemp(path.join(os.tmpdir(), 'ext-sort-'));
  const chunkFiles: string[] = [];

  try {
    // Fase 1: Split & sort chunk ke disk
    const inStream = fs.createReadStream(inputPath, { encoding: 'utf8' });
    const rl = readline.createInterface({ input: inStream, crlfDelay: Infinity });
    let buffer: number[] = [];
    let chunkIdx = 0;

    try {
      for await (const rawLine of rl) {
        const trimmed = rawLine.trim();
        if (trimmed.length === 0) continue;
        buffer.push(Number(trimmed));
        if (buffer.length >= chunkSize) {
          const chunkPath = path.join(tempDir, `run-${chunkIdx++}.txt`);
          await writeChunkFile(chunkPath, buffer);
          chunkFiles.push(chunkPath);
          buffer = [];
        }
      }
      if (buffer.length > 0) {
        const chunkPath = path.join(tempDir, `run-${chunkIdx++}.txt`);
        await writeChunkFile(chunkPath, buffer);
        chunkFiles.push(chunkPath);
      }
    } finally {
      await closeStreamAndReader(rl, inStream);
    }

    if (chunkFiles.length === 0) {
      await fsp.writeFile(outputPath, '', 'utf8');
      return;
    }

    // Fase 2: K-Way Merge streaming dengan Min-Heap
    const readers = chunkFiles.map((file) => {
      const stream = fs.createReadStream(file, { encoding: 'utf8' });
      const lineReader = readline.createInterface({ input: stream, crlfDelay: Infinity });
      const iter = lineReader[Symbol.asyncIterator]();
      return { stream, lineReader, iter };
    });

    const outStream = fs.createWriteStream(outputPath, { encoding: 'utf8' });
    try {
      const heap = new SimpleMinHeap<number>();
      for (let idx = 0; idx < readers.length; idx++) {
        const next = await readers[idx]!.iter.next();
        if (!next.done && next.value.trim().length > 0) {
          heap.push(Number(next.value.trim()), idx);
        }
      }

      while (heap.length > 0) {
        const min = heap.pop();
        const line = `${min.value}\n`;
        if (!outStream.write(line)) {
          await new Promise<void>((resolve) => outStream.once('drain', resolve));
        }
        const next = await readers[min.payload]!.iter.next();
        if (!next.done && next.value.trim().length > 0) {
          heap.push(Number(next.value.trim()), min.payload);
        }
      }

      await new Promise<void>((resolve, reject) => {
        outStream.on('finish', resolve);
        outStream.on('error', reject);
        outStream.end();
      });
    } finally {
      for (const r of readers) {
        await closeStreamAndReader(r.lineReader, r.stream);
      }
      if (!outStream.destroyed) {
        outStream.destroy();
      }
    }
  } finally {
    await fsp.rm(tempDir, { recursive: true, force: true });
  }
}
