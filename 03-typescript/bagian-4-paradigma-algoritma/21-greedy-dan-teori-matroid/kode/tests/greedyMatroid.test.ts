import { describe, expect, it } from 'vitest';
import {
  buildHuffmanCodes,
  decodeHuffman,
  encodeHuffman,
  maxNonOverlappingIntervals,
  scheduleJobsWithDeadlines,
  type DeadlineJob,
  type Interval,
} from '../src/greedyMatroid.js';

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x1_0000_0000;
  };
}

function dpMaxIntervalsOracle(intervals: readonly Interval[]): number {
  if (intervals.length === 0) {
    return 0;
  }
  const sorted = [...intervals].sort((a, b) => a.end - b.end);
  const n = sorted.length;
  const dp = new Int32Array(n);
  let best = 0;
  for (let i = 0; i < n; i++) {
    dp[i] = 1;
    for (let j = 0; j < i; j++) {
      if (sorted[j]!.end <= sorted[i]!.start && dp[j]! + 1 > dp[i]!) {
        dp[i] = dp[j]! + 1;
      }
    }
    if (dp[i]! > best) {
      best = dp[i]!;
    }
  }
  return best;
}

function bruteForceMaxProfitJobs(jobs: readonly DeadlineJob[]): number {
  const n = jobs.length;
  let best = 0;
  const totalMasks = 1 << n;
  for (let mask = 0; mask < totalMasks; mask++) {
    const subset: DeadlineJob[] = [];
    let profit = 0;
    for (let i = 0; i < n; i++) {
      if ((mask & (1 << i)) !== 0) {
        subset.push(jobs[i]!);
        profit += jobs[i]!.profit;
      }
    }
    subset.sort((a, b) => a.deadline - b.deadline);
    let feasible = true;
    for (let t = 0; t < subset.length; t++) {
      if (subset[t]!.deadline < t + 1) {
        feasible = false;
        break;
      }
    }
    if (feasible && profit > best) {
      best = profit;
    }
  }
  return best;
}

describe('M21 Greedy & Teori Matroid', () => {
  it('differential oracle: Earliest Finish Time cocok dengan Interval DP O(n^2)', () => {
    const rng = createRng(202621);
    for (let tc = 0; tc < 30; tc++) {
      const n = 1 + Math.floor(rng() * 25);
      const intervals: Interval[] = [];
      for (let i = 0; i < n; i++) {
        const start = Math.floor(rng() * 40);
        const len = 1 + Math.floor(rng() * 15);
        intervals.push({ id: i, start, end: start + len });
      }
      const chosen = maxNonOverlappingIntervals(intervals);
      expect(chosen.length).toBe(dpMaxIntervalsOracle(intervals));
      for (let i = 1; i < chosen.length; i++) {
        expect(chosen[i]!.start).toBeGreaterThanOrEqual(chosen[i - 1]!.end);
      }
    }
  });

  it('Huffman coding bersifat prefix-free dan lossless round-trip', () => {
    const text = 'abracadabra-matroid-greedy-algorithm';
    const freqs = new Map<string, number>();
    for (const ch of text) {
      freqs.set(ch, (freqs.get(ch) ?? 0) + 1);
    }
    const codes = buildHuffmanCodes(freqs);
    const codeList = Array.from(codes.values());
    for (let i = 0; i < codeList.length; i++) {
      for (let j = 0; j < codeList.length; j++) {
        if (i !== j) {
          expect(codeList[j]!.startsWith(codeList[i]!)).toBe(false);
        }
      }
    }
    const encoded = encodeHuffman(text, codes);
    expect(decodeHuffman(encoded, codes)).toBe(text);

    // Kasus alfabet tunggal
    const singleCodes = buildHuffmanCodes(new Map([['x', 5]]));
    expect(singleCodes.get('x')).toBe('0');
    expect(decodeHuffman(encodeHuffman('xxx', singleCodes), singleCodes)).toBe('xxx');
  });

  it('differential oracle: matroid job scheduling cocok dengan brute-force subset', () => {
    const rng = createRng(7721);
    for (let tc = 0; tc < 20; tc++) {
      const n = 1 + Math.floor(rng() * 10);
      const jobs: DeadlineJob[] = [];
      for (let i = 0; i < n; i++) {
        jobs.push({
          id: i + 1,
          deadline: 1 + Math.floor(rng() * n),
          profit: 10 + Math.floor(rng() * 100),
        });
      }
      const res = scheduleJobsWithDeadlines(jobs);
      expect(res.totalProfit).toBe(bruteForceMaxProfitJobs(jobs));
    }
  });
});
