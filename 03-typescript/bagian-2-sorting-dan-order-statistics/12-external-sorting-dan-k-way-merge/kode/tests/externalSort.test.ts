import * as fsp from 'node:fs/promises';
import * as os from 'node:os';
import * as path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  externalSortFile,
  kWayMergeArrays,
  replacementSelection,
} from '../src/externalSort.js';

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('External Sorting, K-Way Merge & Replacement Selection', () => {
  it('kWayMergeArrays menggabungkan K array terurut dengan benar', () => {
    const runs = [
      [-5, 2, 9],
      [],
      [0, 2, 4, 10],
      [-10, 1, 3],
    ];
    expect(kWayMergeArrays(runs)).toEqual([-10, -5, 0, 1, 2, 2, 3, 4, 9, 10]);
  });

  it('replacementSelection menghasilkan run terurut dengan rata-rata panjang > 1.5M', () => {
    const rng = createRng(202612);
    const n = 2000;
    const m = 50;
    const input = Array.from({ length: n }, () => Math.floor(rng() * 100_000));

    const runs = replacementSelection(input, m);
    for (const run of runs) {
      for (let i = 1; i < run.length; i++) {
        expect(run[i]!).toBeGreaterThanOrEqual(run[i - 1]!);
      }
    }

    const flattened = runs.flat().sort((a, b) => a - b);
    expect(flattened).toEqual([...input].sort((a, b) => a - b));

    const avgRunLength = n / runs.length;
    expect(avgRunLength).toBeGreaterThan(1.5 * m);
  });

  it('externalSortFile mengurutkan 1.500 integer termasuk negatif dengan chunkSize = 120', async () => {
    const dir = await fsp.mkdtemp(path.join(os.tmpdir(), 'ext-sort-test-'));
    try {
      const inputPath = path.join(dir, 'input.txt');
      const outputPath = path.join(dir, 'output.txt');

      const rng = createRng(1212);
      const numbers = Array.from({ length: 1500 }, () => Math.floor(rng() * 20_000) - 10_000);
      await fsp.writeFile(inputPath, numbers.join('\n') + '\n', 'utf8');

      await externalSortFile(inputPath, outputPath, 120);

      const rawOut = await fsp.readFile(outputPath, 'utf8');
      const actual = rawOut
        .trim()
        .split(/\r?\n/)
        .map((line) => Number(line));
      const expected = [...numbers].sort((a, b) => a - b);
      expect(actual).toEqual(expected);
    } finally {
      await fsp.rm(dir, { recursive: true, force: true });
    }
  });
});
