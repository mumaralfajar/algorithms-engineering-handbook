#!/usr/bin/env node
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const trackDir = resolve(scriptDir, "..");
const repoRoot = resolve(trackDir, "..");
const defaults = {
  warmups: 5,
  samples: 7,
};
const customScales = new Map([
  [20, [8, 16, 32]],
  [22, [2, 4, 8]],
  [24, [4, 8, 16]],
  [29, [8, 16, 32]],
]);
const operations = new Map([
  [1, "MemoryLayouts.sumPrimitiveArray(int[])"],
  [2, "DynamicArray.pushBack repeated n times"],
  [3, "DoublyLinkedList.addLast repeated n times"],
  [4, "MonotonicAlgorithms.nextGreaterElements(int[])"],
  [5, "ChainingHashTable.put n keys and get one key"],
  [6, "MatrixLayouts.sumRowMajor on n-by-n matrix"],
  [7, "SortingAlgorithms.countInversions(int[])"],
  [8, "QuickSortVariants.quickSort3Way(int[], seed)"],
  [9, "HeapSort.sortInPlace(int[])"],
  [10, "LinearSorters.radixSortInt32(int[])"],
  [11, "SelectionAlgorithms.medianOfMediansSelect(int[], n/2)"],
  [12, "ExternalMergeSorter.kWayMerge over four sorted runs"],
  [13, "OrderStatisticBst.insert n keys"],
  [14, "AvlTree.insert n keys"],
  [15, "RedBlackTree.insert n keys"],
  [16, "BPlusTree.put n keys"],
  [17, "LazySegmentTree.querySum over n values"],
  [18, "RadixTree.put n keys"],
  [19, "DpBasics.editDistance on two length-n strings"],
  [20, "AdvancedDp.matrixChainOrder on n dimensions"],
  [21, "GreedyMatroid.maxNonOverlappingIntervals on n intervals"],
  [22, "BacktrackingSolvers.countNQueens(n)"],
  [23, "LinearSearchAlgorithms.lowerBound on n sorted values"],
  [24, "DpOptimizations.meetInTheMiddleMaxSubsetSum on n values"],
  [25, "CSR buildDirected plus bfsShortestPath on an n-vertex chain"],
  [26, "DirectedGraphAlgorithms.tarjanScc on an n-vertex chain"],
  [27, "MstDsuAlgorithms.kruskalMst on an n-vertex weighted chain"],
  [28, "ShortestPathAlgorithms.dijkstra on an n-vertex weighted chain"],
  [29, "AllPairsAlgorithms.floydWarshall on n vertices"],
  [30, "Dinic maxFlow on an n-vertex unit-capacity chain"],
  [31, "StringMatcher.kmpSearch on a deterministic length-n text"],
  [32, "AhoCorasickAutomaton build four patterns and scan length-n text"],
  [33, "GeometryAlgorithms.convexHullAndrew on n points"],
  [34, "BloomFilter add n keys and query one key"],
  [35, "ConsistentHashRing add nodes and route n keys"],
  [36, "PersistentSegmentTree create n versions by path-copy updates"],
  [37, "PolynomialVerifiers.verifySubsetSum on n values"],
  [38, "PolynomialReductions.reduceThreeSatToClique on n clauses"],
  [39, "ApproximationAlgorithms.vertexCover2Approx on an n-vertex path"],
  [40, "RandomizedOnlineAlgorithms.lruPagingMisses on n requests"],
  [41, "ParallelAndLockFree.parallelMergeSort on n values"],
  [42, "JvmPerfKernels.sumSquaredDistancesSoA on n points"],
]);

function options(argv) {
  const parsed = { ...defaults, outputDir: null };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--output-dir" && argv[i + 1]) parsed.outputDir = argv[++i];
    else if (argv[i] === "--warmups" && argv[i + 1]) parsed.warmups = Number(argv[++i]);
    else if (argv[i] === "--samples" && argv[i + 1]) parsed.samples = Number(argv[++i]);
    else throw new Error(`Unknown or incomplete option: ${argv[i]}`);
  }
  if (!parsed.outputDir) throw new Error("--output-dir is required; choose a CI artifact directory outside tracked source.");
  if (!Number.isInteger(parsed.warmups) || parsed.warmups < 0) throw new Error("--warmups must be a non-negative integer.");
  if (!Number.isInteger(parsed.samples) || parsed.samples < 5) throw new Error("--samples must be an integer of at least 5.");
  return parsed;
}

function run(command, args, cwd, includeStderr = false) {
  const result = spawnSync(command, args, {
    cwd,
    encoding: "utf8",
    maxBuffer: 16 * 1024 * 1024,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} failed in ${cwd} (exit ${result.status})\n${result.stdout}\n${result.stderr}`);
  }
  return includeStderr ? `${result.stdout}${result.stderr}` : result.stdout;
}

async function findLabs() {
  const sections = (await readdir(trackDir, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory() && entry.name.startsWith("bagian-"));
  const labs = [];
  for (const section of sections) {
    const modules = await readdir(join(trackDir, section.name), { withFileTypes: true });
    for (const module of modules) {
      if (!module.isDirectory()) continue;
      const match = module.name.match(/^(\d{2})-/);
      if (!match) continue;
      const id = Number(match[1]);
      const projectDir = join(trackDir, section.name, module.name, "kode");
      try {
        await readFile(join(projectDir, "pom.xml"));
        labs.push({ id, projectDir });
      } catch {
        throw new Error(`Module ${id} is missing kode/pom.xml`);
      }
    }
  }
  labs.sort((a, b) => a.id - b.id);
  if (labs.length !== 42 || labs.some((lab, i) => lab.id !== i + 1)) {
    throw new Error(`Expected labs M01-M42 exactly once; discovered ${labs.map((lab) => lab.id).join(",")}`);
  }
  return labs;
}

function scalesFor(id) {
  return customScales.get(id) ?? [32, 64, 128];
}

function benchmarkModule(lab, opts) {
  const scaleList = scalesFor(lab.id).join(",");
  const javaSource = join(scriptDir, "BenchmarkHarness.java");
  const classPath = resolve(lab.projectDir, "target/classes");
  const output = run("java", [
    "--class-path", classPath,
    javaSource,
    String(lab.id),
    scaleList,
    String(opts.warmups),
    String(opts.samples),
  ], repoRoot);
  const rows = output.trim().split(/\r?\n/).filter(Boolean).map((line) => JSON.parse(line));
  if (rows.length !== scalesFor(lab.id).length) throw new Error(`M${lab.id}: benchmark did not return every requested scale`);
  if (rows.length < 3 || rows.some((row, i) => i > 0 && row.inputSize <= rows[i - 1].inputSize)) {
    throw new Error(`M${lab.id}: expected at least three strictly increasing input sizes`);
  }
  const measurements = [];
  for (const [index, row] of rows.entries()) {
    const samplesMs = row.elapsedSamplesNs.map((elapsedNs) => elapsedNs / 1_000_000);
    const meanMs = samplesMs.reduce((sum, value) => sum + value, 0) / samplesMs.length;
    const previous = measurements.at(-1);
    measurements.push({
      n: row.inputSize,
      samplesMs,
      meanMs,
      doublingRatio: !previous || previous.meanMs === 0 ? null : meanMs / previous.meanMs,
    });
  }
  return {
    moduleId: `M${String(lab.id).padStart(2, "0")}`,
    operation: operations.get(lab.id),
    measurements,
  };
}

async function main() {
  const opts = options(process.argv.slice(2));
  const labs = await findLabs();
  const results = [];

  for (const lab of labs) {
    process.stderr.write(`M${String(lab.id).padStart(2, "0")}: running tests and scale benchmark\n`);
    run("bash", ["./mvnw", "-q", "-B", "test"], lab.projectDir);
    results.push(benchmarkModule(lab, opts));
  }

  const destination = resolve(repoRoot, opts.outputDir);
  if (destination === trackDir || destination.startsWith(`${trackDir}/`)) {
    const relative = destination.slice(trackDir.length + 1);
    if (!relative.startsWith(".benchmark-results/") && relative !== ".benchmark-results") {
      throw new Error("Output inside 02-java must be under the ignored .benchmark-results/ directory.");
    }
  }
  await mkdir(destination, { recursive: true });
  const report = {
    track: "Java",
    generatedAt: new Date().toISOString(),
    results,
  };
  const file = join(destination, "benchmark-results.json");
  await writeFile(file, `${JSON.stringify(report, null, 2)}\n`, "utf8");
  process.stdout.write(`Wrote ${file}\n`);
}

main().catch((error) => {
  process.stderr.write(`${error.stack ?? error}\n`);
  process.exitCode = 1;
});
