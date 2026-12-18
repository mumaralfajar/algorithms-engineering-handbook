#!/usr/bin/env node
import { mkdir, realpath, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { resolve, relative, sep } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { registerHooks } from 'node:module';
import { performance } from 'node:perf_hooks';

const trackRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const repositoryRoot = resolve(trackRoot, '..');

function parseArgs(argv) {
  const options = { outputDir: undefined, samples: 7, warmups: 10 };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      console.log(
        'Usage: node 03-typescript/scripts/run-benchmarks.mjs --output-dir <directory> [--samples 7] [--warmups 10]'
      );
      process.exit(0);
    }
    if (arg === '--output-dir' || arg === '--samples' || arg === '--warmups') {
      const value = argv[++i];
      if (!value || value.startsWith('--')) throw new Error(`Missing value for ${arg}`);
      if (arg === '--output-dir') options.outputDir = resolve(repositoryRoot, value);
      else options[arg === '--samples' ? 'samples' : 'warmups'] = Number(value);
      continue;
    }
    if (arg.startsWith('--output-dir=')) {
      options.outputDir = resolve(repositoryRoot, arg.slice('--output-dir='.length));
      continue;
    }
    throw new Error(`Unknown argument: ${arg}`);
  }
  if (!options.outputDir) throw new Error('--output-dir is required');
  if (!Number.isInteger(options.samples) || options.samples < 5) {
    throw new Error('--samples must be an integer of at least 5');
  }
  if (!Number.isInteger(options.warmups) || options.warmups < 0) {
    throw new Error('--warmups must be a non-negative integer');
  }
  const outputRelative = relative(trackRoot, options.outputDir);
  if (outputRelative === '' || (!outputRelative.startsWith(`..${sep}`) && outputRelative !== '..')) {
    throw new Error('Output directory must be outside 03-typescript to keep generated results out of source');
  }
  return options;
}

const options = parseArgs(process.argv.slice(2));

// Node's native TypeScript type stripping runs the checked-in lab sources directly.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.endsWith('.js') && context.parentURL?.startsWith('file:')) {
      const candidate = new URL(specifier, context.parentURL);
      candidate.pathname = candidate.pathname.replace(/\.js$/, '.ts');
      if (existsSync(fileURLToPath(candidate))) return nextResolve(candidate.href, context);
    }
    return nextResolve(specifier, context);
  },
});

const pathFor = (modulePath) => resolve(trackRoot, modulePath);
const makeNumbers = (n, seed = 0x13579bdf) => {
  let state = seed >>> 0;
  return Array.from({ length: n }, () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state | 0;
  });
};
const isSorted = (values) => values.every((value, i) => i === 0 || values[i - 1] <= value);
const compareNumbers = (a, b) => a - b;

const labs = [
  {
    id: 'M01',
    module: 'bagian-1-memori-dan-struktur-linear/01-model-memori-runtime/kode/src/memoryModel.ts',
    sizes: [256, 512, 1024],
    prepare: (m, n) => {
      const points = m.createMonomorphicPoints(n);
      return () => m.sumZObjects(points);
    },
    run: (m, n) => m.sumZObjects(m.createMonomorphicPoints(n)),
    check: (v, n) => v === n * (n - 1),
  },
  {
    id: 'M02',
    module: 'bagian-1-memori-dan-struktur-linear/02-dynamic-array-dan-amortized-resizing/kode/src/dynamicArray.ts',
    sizes: [256, 512, 1024],
    run: (m, n) => {
      const array = new m.DynamicArray();
      for (let i = 0; i < n; i++) array.push(i);
      return array.toArray();
    },
    check: (v, n) => v.length === n && v[n - 1] === n - 1,
  },
  {
    id: 'M03',
    module: 'bagian-1-memori-dan-struktur-linear/03-linked-list-dan-skip-list/kode/src/doublyLinkedList.ts',
    sizes: [128, 256, 512],
    run: (m, n) => {
      const list = new m.DoublyLinkedList();
      for (let i = 0; i < n; i++) list.pushLast(i);
      return list.toArray();
    },
    check: (v, n) => v.length === n && v[n - 1] === n - 1,
  },
  {
    id: 'M04',
    module: 'bagian-1-memori-dan-struktur-linear/04-stack-queue-deque-dan-monotonic/kode/src/monotonicAlgorithms.ts',
    sizes: [256, 512, 1024],
    run: (m, n) => m.slidingWindowMaximum(makeNumbers(n), 32),
    check: (v, n) => v.length === n - 31,
  },
  {
    id: 'M05',
    module: 'bagian-1-memori-dan-struktur-linear/05-hash-table-dan-universal-hashing/kode/src/chainingHashTable.ts',
    sizes: [128, 256, 512],
    run: (m, n) => {
      const table = new m.ChainingHashTable();
      for (let i = 0; i < n; i++) table.set(i, i * 2);
      return table.get(n - 1);
    },
    check: (v, n) => v === (n - 1) * 2,
  },
  {
    id: 'M06',
    module: 'bagian-1-memori-dan-struktur-linear/06-cache-locality-dan-constant-factor/kode/src/cacheLocality.ts',
    sizes: [32, 64, 128],
    prepare: (m, n) => {
      const matrix = Int32Array.from({ length: n * n }, (_, i) => i & 7);
      return () => m.sumRowMajor(matrix, n, n);
    },
    run: (m, n) => m.sumRowMajor(Int32Array.from({ length: n * n }, (_, i) => i & 7), n, n),
    check: (v, n) => v === 3.5 * n * n,
  },
  {
    id: 'M07',
    module: 'bagian-2-sorting-dan-order-statistics/07-insertion-merge-dan-timsort/kode/src/sortingBasics.ts',
    sizes: [256, 512, 1024],
    run: (m, n) => {
      const values = makeNumbers(n);
      m.mergeSort(values, compareNumbers);
      return values;
    },
    check: (v, n) => v.length === n && isSorted(v),
  },
  {
    id: 'M08',
    module: 'bagian-2-sorting-dan-order-statistics/08-quicksort-dan-randomized-analysis/kode/src/quickSort.ts',
    sizes: [256, 512, 1024],
    run: (m, n) => {
      const values = makeNumbers(n);
      m.introSort(values);
      return values;
    },
    check: (v, n) => v.length === n && isSorted(v),
  },
  {
    id: 'M09',
    module: 'bagian-2-sorting-dan-order-statistics/09-heap-heapsort-dan-priority-queue/kode/src/binaryHeap.ts',
    sizes: [256, 512, 1024],
    run: (m, n) => {
      const values = makeNumbers(n);
      m.heapSort(values);
      return values;
    },
    check: (v, n) => v.length === n && isSorted(v),
  },
  {
    id: 'M10',
    module: 'bagian-2-sorting-dan-order-statistics/10-lower-bound-dan-linear-time-sorting/kode/src/linearSort.ts',
    sizes: [256, 512, 1024],
    run: (m, n) => m.radixSortInt32(Int32Array.from(makeNumbers(n))),
    check: (v, n) => v.length === n && isSorted(v),
  },
  {
    id: 'M11',
    module: 'bagian-2-sorting-dan-order-statistics/11-order-statistics-dan-median-of-medians/kode/src/orderStats.ts',
    sizes: [256, 512, 1024],
    run: (m, n) => m.quickSelect(Array.from({ length: n }, (_, i) => n - i), Math.floor(n / 2)),
    check: (v, n) => v === Math.floor(n / 2) + 1,
  },
  {
    id: 'M12',
    module: 'bagian-2-sorting-dan-order-statistics/12-external-sorting-dan-k-way-merge/kode/src/externalSort.ts',
    sizes: [256, 512, 1024],
    run: (m, n) => {
      const runCount = 8;
      const runs = Array.from({ length: runCount }, (_, r) =>
        Array.from({ length: n / runCount }, (_, i) => i * runCount + r)
      );
      return m.kWayMergeArrays(runs);
    },
    check: (v, n) => v.length === n && isSorted(v),
  },
  {
    id: 'M13',
    module: 'bagian-3-pohon-dan-indexing/13-bst-dan-order-statistic-tree/kode/src/orderStatisticBst.ts',
    sizes: [128, 256, 512],
    run: (m, n) => {
      const tree = new m.OrderStatisticBst(compareNumbers);
      for (let i = 0; i < n; i++) tree.insert(i, i);
      return tree.select(Math.floor(n / 2)).key;
    },
    check: (v, n) => v === Math.floor(n / 2),
  },
  {
    id: 'M14',
    module: 'bagian-3-pohon-dan-indexing/14-avl-tree/kode/src/avlTree.ts',
    sizes: [128, 256, 512],
    run: (m, n) => {
      const tree = new m.AvlTree(compareNumbers);
      for (let i = 0; i < n; i++) tree.insert(i, i);
      return tree.get(n - 1);
    },
    check: (v, n) => v === n - 1,
  },
  {
    id: 'M15',
    module: 'bagian-3-pohon-dan-indexing/15-red-black-tree/kode/src/redBlackTree.ts',
    sizes: [128, 256, 512],
    run: (m, n) => {
      const tree = new m.RedBlackTree(compareNumbers);
      for (let i = 0; i < n; i++) tree.insert(i, i);
      return tree.get(n - 1);
    },
    check: (v, n) => v === n - 1,
  },
  {
    id: 'M16',
    module: 'bagian-3-pohon-dan-indexing/16-btree-dan-bplus-tree/kode/src/bPlusTree.ts',
    sizes: [128, 256, 512],
    run: (m, n) => {
      const tree = new m.BPlusTree(compareNumbers);
      for (let i = 0; i < n; i++) tree.put(i, i);
      return tree.get(n - 1);
    },
    check: (v, n) => v === n - 1,
  },
  {
    id: 'M17',
    module: 'bagian-3-pohon-dan-indexing/17-segment-tree-dan-fenwick-bit/kode/src/fenwickTree.ts',
    sizes: [256, 512, 1024],
    run: (m, n) => {
      const tree = new m.FenwickTree(n);
      for (let i = 0; i < n; i++) tree.add(i, 1);
      return tree.prefixSum(n - 1);
    },
    check: (v, n) => v === n,
  },
  {
    id: 'M18',
    module: 'bagian-3-pohon-dan-indexing/18-trie-dan-radix-tree/kode/src/radixTree.ts',
    sizes: [128, 256, 512],
    run: (m, n) => {
      const tree = new m.RadixTree();
      for (let i = 0; i < n; i++) tree.put(`key-${String(i).padStart(6, '0')}`, i);
      return tree.get(`key-${String(n - 1).padStart(6, '0')}`);
    },
    check: (v, n) => v === n - 1,
  },
  {
    id: 'M19',
    module: 'bagian-4-paradigma-algoritma/19-dynamic-programming-dasar/kode/src/dpBasics.ts',
    sizes: [16, 32, 64],
    run: (m, n) => m.editDistance('a'.repeat(n), 'b'.repeat(n)),
    check: (v, n) => v === n,
  },
  {
    id: 'M20',
    module: 'bagian-4-paradigma-algoritma/20-dynamic-programming-lanjutan/kode/src/advancedDp.ts',
    sizes: [8, 16, 32],
    run: (m, n) => m.matrixChainOrder(Array(n + 1).fill(10)).minMultiplications,
    check: (v, n) => v === (n - 1) * 1000,
  },
  {
    id: 'M21',
    module: 'bagian-4-paradigma-algoritma/21-greedy-dan-teori-matroid/kode/src/greedyMatroid.ts',
    sizes: [256, 512, 1024],
    run: (m, n) =>
      m.maxNonOverlappingIntervals(
        Array.from({ length: n }, (_, i) => ({ start: i * 2, end: i * 2 + 1 }))
      ),
    check: (v, n) => v.length === n,
  },
  {
    id: 'M22',
    module: 'bagian-4-paradigma-algoritma/22-backtracking-dan-branch-and-bound/kode/src/backtracking.ts',
    sizes: [1, 2, 4],
    run: (m, n) => m.countNQueens(n),
    check: (v, n) => v === ({ 1: 1, 2: 0, 4: 2 })[n],
  },
  {
    id: 'M23',
    module: 'bagian-4-paradigma-algoritma/23-two-pointers-sliding-window-dan-binary-search/kode/src/linearSearch.ts',
    sizes: [256, 512, 1024],
    run: (m, n) => m.lowerBound(Array.from({ length: n }, (_, i) => i * 2), n),
    check: (v, n) => v === Math.ceil(n / 2),
  },
  {
    id: 'M24',
    module: 'bagian-4-paradigma-algoritma/24-meet-in-the-middle-dan-dp-optimization/kode/src/dpOptimization.ts',
    sizes: [4, 8, 16],
    run: (m, n) => m.meetInTheMiddleMaxSubsetSum(Array(n).fill(1), Math.floor(n / 2)),
    check: (v, n) => v === Math.floor(n / 2),
  },
  {
    id: 'M25',
    module: 'bagian-5-graf-dan-network-flow/25-representasi-graf-bfs-dan-dfs/kode/src/csrGraph.ts',
    sizes: [32, 64, 128],
    run: (m, n) => {
      const edges = Array.from({ length: n - 1 }, (_, i) => [i, i + 1]);
      return m.CsrGraph.buildDirected(n, edges).bfsShortestPath(0).distances[n - 1];
    },
    check: (v, n) => v === n - 1,
  },
  {
    id: 'M26',
    module: 'bagian-5-graf-dan-network-flow/26-topological-sort-dan-scc/kode/src/directedGraph.ts',
    sizes: [64, 128, 256],
    run: (m, n) =>
      m.tarjanScc(n, Array.from({ length: n - 1 }, (_, i) => [i, i + 1])).length,
    check: (v, n) => v === n,
  },
  {
    id: 'M27',
    module: 'bagian-5-graf-dan-network-flow/27-dsu-dan-minimum-spanning-tree/kode/src/mstDsu.ts',
    sizes: [64, 128, 256],
    run: (m, n) =>
      m.kruskalMst(
        n,
        Array.from({ length: n - 1 }, (_, i) => ({ u: i, v: i + 1, weight: 1 }))
      ).totalWeight,
    check: (v, n) => v === n - 1,
  },
  {
    id: 'M28',
    module: 'bagian-5-graf-dan-network-flow/28-single-source-shortest-paths/kode/src/shortestPaths.ts',
    sizes: [64, 128, 256],
    run: (m, n) =>
      m.dijkstra(
        n,
        Array.from({ length: n - 1 }, (_, i) => ({ u: i, v: i + 1, weight: 1 })),
        0
      )[n - 1],
    check: (v, n) => v === n - 1,
  },
  {
    id: 'M29',
    module: 'bagian-5-graf-dan-network-flow/29-all-pairs-shortest-paths/kode/src/allPairs.ts',
    sizes: [8, 16, 32],
    run: (m, n) =>
      m.floydWarshall(
        n,
        Array.from({ length: n - 1 }, (_, i) => ({ u: i, v: i + 1, weight: 1 }))
      ).distances[n - 1],
    check: (v, n) => v === n - 1,
  },
  {
    id: 'M30',
    module: 'bagian-5-graf-dan-network-flow/30-maximum-flow-dan-min-cut/kode/src/networkFlow.ts',
    sizes: [32, 64, 128],
    run: (m, n) => {
      const flow = new m.DinicSolver(n);
      for (let i = 0; i < n - 1; i++) flow.addEdge(i, i + 1, 1);
      return flow.maxFlow(0, n - 1);
    },
    check: (v) => v === 1,
  },
  {
    id: 'M31',
    module: 'bagian-6-string-geometri-dan-probabilistik/31-string-matching-kmp-z-rabin-karp/kode/src/stringMatcher.ts',
    sizes: [256, 512, 1024],
    run: (m, n) => m.kmpSearch('ab'.repeat(n / 2), 'abababab'),
    check: (v, n) => v.length === n / 2 - 3,
  },
  {
    id: 'M32',
    module: 'bagian-6-string-geometri-dan-probabilistik/32-aho-corasick-dan-suffix-array/kode/src/advancedString.ts',
    sizes: [256, 512, 1024],
    run: (m, n) => m.buildSuffixArray('ab'.repeat(n / 2)),
    check: (v, n) => v.length === n,
  },
  {
    id: 'M33',
    module: 'bagian-6-string-geometri-dan-probabilistik/33-computational-geometry/kode/src/geometry.ts',
    sizes: [256, 512, 1024],
    run: (m, n) =>
      m.convexHullAndrew(Array.from({ length: n }, (_, i) => ({ x: i, y: (i * 37) % n }))).length,
    check: (v) => v >= 2,
  },
  {
    id: 'M34',
    module: 'bagian-6-string-geometri-dan-probabilistik/34-probabilistic-data-structures/kode/src/probabilistic.ts',
    sizes: [256, 512, 1024],
    run: (m, n) => {
      const filter = new m.BloomFilter(n, 0.01);
      for (let i = 0; i < n; i++) filter.add(`item-${i}`);
      return Array.from({ length: n }, (_, i) => filter.mightContain(`item-${i}`)).every(Boolean);
    },
    check: (v) => v === true,
  },
  {
    id: 'M35',
    module: 'bagian-6-string-geometri-dan-probabilistik/35-consistent-hashing-dan-lsm-tree/kode/src/distributed.ts',
    sizes: [128, 256, 512],
    run: (m, n) => {
      const store = new m.MiniLsmWithBloom(16);
      for (let i = 0; i < n; i++) store.put(`k${i}`, `v${i}`);
      return store.get(`k${n - 1}`);
    },
    check: (v, n) => v === `v${n - 1}`,
  },
  {
    id: 'M36',
    module: 'bagian-6-string-geometri-dan-probabilistik/36-persistent-data-structures/kode/src/persistent.ts',
    sizes: [128, 256, 512],
    run: (m, n) => {
      const tree = new m.PersistentSegmentTree(Array(n).fill(1));
      let version = 0;
      for (let i = 0; i < n; i++) version = tree.update(version, i, 2);
      return tree.rangeSum(version, 0, n - 1);
    },
    check: (v, n) => v === n * 2,
  },
  {
    id: 'M37',
    module: 'bagian-7-kompleksitas-dan-topik-khusus/37-kelas-p-np-dan-verifikasi/kode/src/polynomialVerifiers.ts',
    sizes: [128, 256, 512],
    run: (m, n) => {
      const numbers = Array.from({ length: n }, (_, i) => BigInt(i + 1));
      const indices = Array.from({ length: Math.floor(n / 2) }, (_, i) => i);
      const target = indices.reduce((sum, i) => sum + numbers[i], 0n);
      return m.verifySubsetSum(numbers, target, indices);
    },
    check: (v) => v === true,
  },
  {
    id: 'M38',
    module: 'bagian-7-kompleksitas-dan-topik-khusus/38-np-completeness-dan-reduksi/kode/src/polynomialReductions.ts',
    sizes: [4, 8, 16],
    run: (m, n) => {
      const clauses = Array.from({ length: n }, (_, i) => [i + 1, -(i + 1), (i % n) + 1]);
      return m.reduceThreeSatToClique(clauses).graph.vertexCount;
    },
    check: (v, n) => v === 3 * n,
  },
  {
    id: 'M39',
    module: 'bagian-7-kompleksitas-dan-topik-khusus/39-approximation-algorithms/kode/src/approximationAlgorithms.ts',
    sizes: [128, 256, 512],
    run: (m, n) =>
      m.vertexCover2Approx(
        n,
        Array.from({ length: n }, (_, i) => ({ u: i, v: (i + 1) % n }))
      ).length,
    check: (v, n) => v >= n / 2 && v <= n,
  },
  {
    id: 'M40',
    module: 'bagian-7-kompleksitas-dan-topik-khusus/40-randomized-dan-online-algorithms/kode/src/randomizedOnline.ts',
    sizes: [256, 512, 1024],
    run: (m, n) => m.lruPagingMisses(32, Array.from({ length: n }, (_, i) => i % 64)),
    check: (v, n) => v > 0 && v <= n,
  },
  {
    id: 'M41',
    module: 'bagian-7-kompleksitas-dan-topik-khusus/41-parallel-dan-lock-free-algorithms/kode/src/parallelLockFree.ts',
    sizes: [256, 512, 1024],
    run: (m, n) => m.divideAndConquerMergeSort(Int32Array.from(makeNumbers(n))).workOps,
    check: (v) => Number.isInteger(v) && v > 0,
  },
  {
    id: 'M42',
    module: 'bagian-7-kompleksitas-dan-topik-khusus/42-optimasi-v8-typedarray-dan-wasm/kode/src/v8PerfKernels.ts',
    sizes: [256, 512, 1024],
    run: (m, n) =>
      m.parseAndSumCsvZeroAlloc(Array.from({ length: n }, (_, i) => String(i % 10)).join(',')),
    check: (v, n) => {
      const cycles = Math.floor(n / 10);
      const remainder = n % 10;
      return v === cycles * 45 + (remainder * (remainder - 1)) / 2;
    },
  },
];

const operations = {
  M01: 'sumZObjects over n prebuilt monomorphic points',
  M02: 'DynamicArray: push n values, then materialize with toArray()',
  M03: 'DoublyLinkedList: pushLast n values, then materialize with toArray()',
  M04: 'slidingWindowMaximum(n deterministic values, window=32)',
  M05: 'ChainingHashTable: insert n key/value pairs, then get the last key',
  M06: 'sumRowMajor over a prebuilt n-by-n Int32Array',
  M07: 'mergeSort(n deterministic integers)',
  M08: 'introSort(n deterministic integers)',
  M09: 'heapSort(n deterministic integers)',
  M10: 'radixSortInt32(Int32Array(n))',
  M11: 'quickSelect(descending n integers, k=floor(n/2))',
  M12: 'kWayMergeArrays(8 sorted runs containing n values)',
  M13: 'OrderStatisticBst: insert n ordered keys, then select(floor(n/2))',
  M14: 'AvlTree: insert n ordered keys, then get(last key)',
  M15: 'RedBlackTree: insert n ordered keys, then get(last key)',
  M16: 'BPlusTree: put n ordered keys, then get(last key)',
  M17: 'FenwickTree: n point additions, then prefixSum(n-1)',
  M18: 'RadixTree: put n fixed-width string keys, then get(last key)',
  M19: 'editDistance(equal-length strings of length n)',
  M20: 'matrixChainOrder(n matrices with equal dimensions)',
  M21: 'maxNonOverlappingIntervals(n disjoint intervals)',
  M22: 'countNQueens(n)',
  M23: 'lowerBound(n sorted even integers, target=n)',
  M24: 'meetInTheMiddleMaxSubsetSum(n unit weights, capacity=floor(n/2))',
  M25: 'CSR buildDirected(path graph with n vertices), then BFS from 0',
  M26: 'tarjanScc(n vertices, directed path edges)',
  M27: 'kruskalMst(path graph with n vertices)',
  M28: 'dijkstra(n vertices, directed path edges, source=0)',
  M29: 'floydWarshall(n vertices, directed path edges)',
  M30: 'DinicSolver: build unit-capacity path with n vertices, then maxFlow',
  M31: 'kmpSearch(periodic text of length n, pattern length 8)',
  M32: 'buildSuffixArray(periodic string of length n)',
  M33: 'convexHullAndrew(n deterministic planar points)',
  M34: 'BloomFilter: add and query n deterministic keys',
  M35: 'MiniLsmWithBloom: put n keys, then get the last key',
  M36: 'PersistentSegmentTree: build n values, then create n point-update versions',
  M37: 'verifySubsetSum(n bigint values, witness of floor(n/2) indices)',
  M38: 'reduceThreeSatToClique(n three-literal clauses)',
  M39: 'vertexCover2Approx(cycle graph with n vertices)',
  M40: 'lruPagingMisses(n deterministic page requests, cache size 32)',
  M41: 'divideAndConquerMergeSort(Int32Array(n))',
  M42: 'parseAndSumCsvZeroAlloc(CSV containing n single-digit values)',
};

if (labs.length !== 42 || new Set(labs.map((lab) => lab.id)).size !== 42) {
  throw new Error(`Benchmark registry must contain exactly 42 unique labs; found ${labs.length}`);
}
for (const lab of labs) {
  lab.operation = operations[lab.id];
  if (!lab.operation) throw new Error(`${lab.id} is missing its measured operation description`);
  if (
    lab.sizes.length < 3 ||
    lab.sizes.some((size, index) => index > 0 && size !== lab.sizes[index - 1] * 2)
  ) {
    throw new Error(`${lab.id} input sizes must form an exact doubling series`);
  }
}

const modules = new Map();
for (const lab of labs) {
  const moduleUrl = pathToFileURL(pathFor(lab.module)).href;
  modules.set(lab.id, await import(moduleUrl));
}

const results = [];
const targetBatchDurationMs = 50;
const calibrationCalls = 16;
const calibrationSamples = 3;
const maxIterationsPerSample = 1_000_000;
for (const lab of labs) {
  const module = modules.get(lab.id);
  const measurements = [];
  for (const inputSize of lab.sizes) {
    const invoke = lab.prepare
      ? lab.prepare(module, inputSize)
      : () => lab.run(module, inputSize);
    const verified = invoke();
    if (!lab.check(verified, inputSize)) {
      throw new Error(`${lab.id} correctness check failed at input size ${inputSize}`);
    }
    for (let i = 0; i < options.warmups; i++) invoke();

    const calibrationPerCallMs = [];
    for (let sample = 0; sample < calibrationSamples; sample++) {
      const start = performance.now();
      let value;
      for (let iteration = 0; iteration < calibrationCalls; iteration++) value = invoke();
      const elapsed = performance.now() - start;
      if (!lab.check(value, inputSize)) {
        throw new Error(`${lab.id} correctness check failed during calibration at size ${inputSize}`);
      }
      calibrationPerCallMs.push(elapsed / calibrationCalls);
    }
    const estimatedCallMs = [...calibrationPerCallMs].sort((a, b) => a - b)[1];
    const iterationsPerSample = Math.min(
      maxIterationsPerSample,
      Math.max(5, Math.ceil(targetBatchDurationMs / (estimatedCallMs || Number.MIN_VALUE)))
    );

    const elapsedPerIterationSamplesMs = [];
    for (let i = 0; i < options.samples; i++) {
      const start = performance.now();
      let value;
      for (let iteration = 0; iteration < iterationsPerSample; iteration++) {
        value = invoke();
      }
      const elapsed = performance.now() - start;
      if (!lab.check(value, inputSize)) {
        throw new Error(`${lab.id} correctness check failed in timed sample at size ${inputSize}`);
      }
      elapsedPerIterationSamplesMs.push(elapsed / iterationsPerSample);
    }
    const meanMs =
      elapsedPerIterationSamplesMs.reduce((sum, sample) => sum + sample, 0) /
      elapsedPerIterationSamplesMs.length;
    const previous = measurements.at(-1);
    measurements.push({
      n: inputSize,
      samplesMs: elapsedPerIterationSamplesMs,
      meanMs,
      doublingRatio: previous && previous.meanMs > 0 ? meanMs / previous.meanMs : null,
    });
  }
  results.push({
    moduleId: lab.id,
    operation: lab.operation,
    measurements,
  });
  console.log(`${lab.id}: completed ${measurements.length} input sizes`);
}

await mkdir(options.outputDir, { recursive: true });
const actualOutputDir = await realpath(options.outputDir);
const actualOutputRelative = relative(trackRoot, actualOutputDir);
if (
  actualOutputRelative === '' ||
  (!actualOutputRelative.startsWith(`..${sep}`) && actualOutputRelative !== '..')
) {
  throw new Error('Resolved output directory must be outside 03-typescript');
}
const outputFile = resolve(actualOutputDir, 'benchmark-results.json');
const output = {
  track: 'TypeScript',
  generatedAt: new Date().toISOString(),
  results,
};
await writeFile(outputFile, `${JSON.stringify(output, null, 2)}\n`, 'utf8');
console.log(`Wrote ${results.length} labs to ${outputFile}`);
