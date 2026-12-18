import java.lang.reflect.Constructor;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

public final class BenchmarkHarness {
    private static volatile long blackhole;
    private static final long TARGET_SAMPLE_NS = 50_000_000L;
    private static final int CALIBRATION_ITERATIONS = 32;
    private static final int MAX_ITERATIONS = 1_000_000;
    private static final Map<String, Method> METHODS = new HashMap<>();
    private static final Map<String, Constructor<?>> CONSTRUCTORS = new HashMap<>();

    private BenchmarkHarness() {}

    public static void main(String[] args) throws Exception {
        int lab = Integer.parseInt(args[0]);
        String[] scales = args[1].split(",");
        int warmups = Integer.parseInt(args[2]);
        int samples = Integer.parseInt(args[3]);
        for (String scale : scales) {
            int n = Integer.parseInt(scale);
            for (int i = 0; i < CALIBRATION_ITERATIONS; i++) run(lab, n);
            int iterations = calibratedBatchSize(lab, n);
            for (int i = 0; i < warmups; i++) {
                for (int iteration = 0; iteration < iterations; iteration++) run(lab, n);
            }
            iterations = calibratedBatchSize(lab, n);
            for (int iteration = 0; iteration < iterations; iteration++) run(lab, n);
            double[] elapsed = new double[samples];
            for (int i = 0; i < samples; i++) {
                long start = System.nanoTime();
                for (int iteration = 0; iteration < iterations; iteration++) run(lab, n);
                elapsed[i] = (System.nanoTime() - start) / (double) iterations;
            }
            System.out.printf("{\"inputSize\":%d,\"elapsedSamplesNs\":%s}%n", n, json(elapsed));
        }
    }

    private static int calibratedBatchSize(int lab, int n) throws Exception {
        long start = System.nanoTime();
        for (int iteration = 0; iteration < CALIBRATION_ITERATIONS; iteration++) run(lab, n);
        double nsPerCall = (System.nanoTime() - start) / (double) CALIBRATION_ITERATIONS;
        return (int) Math.max(1, Math.min(MAX_ITERATIONS,
                Math.ceil(TARGET_SAMPLE_NS / Math.max(1.0, nsPerCall))));
    }

    private static String json(double[] values) {
        StringBuilder out = new StringBuilder("[");
        for (int i = 0; i < values.length; i++) {
            if (i > 0) out.append(',');
            out.append(Double.toString(values[i]));
        }
        return out.append(']').toString();
    }

    private static void run(int lab, int n) throws Exception {
        switch (lab) {
            case 1 -> consume(call("com.handbook.dsa.m01.MemoryLayouts", "sumPrimitiveArray", ints(n)));
            case 2 -> {
                Object a = construct("com.handbook.dsa.m02.DynamicArray");
                for (int i = 0; i < n; i++) call(a, "pushBack", i);
                consume(call(a, "size"));
            }
            case 3 -> {
                Object list = construct("com.handbook.dsa.m03.DoublyLinkedList");
                for (int i = 0; i < n; i++) call(list, "addLast", i);
                consume(call(list, "size"));
            }
            case 4 -> consume(call("com.handbook.dsa.m04.MonotonicAlgorithms", "nextGreaterElements", ints(n)));
            case 5 -> {
                Object table = construct("com.handbook.dsa.m05.ChainingHashTable", n, 0x5eedL);
                for (int i = 0; i < n; i++) call(table, "put", i, i);
                consume(call(table, "get", n / 2));
            }
            case 6 -> consume(call("com.handbook.dsa.m06.MatrixLayouts", "sumRowMajor", ints(n * n), n, n));
            case 7 -> consume(call("com.handbook.dsa.m07.SortingAlgorithms", "countInversions", ints(n)));
            case 8 -> consume(call("com.handbook.dsa.m08.QuickSortVariants", "quickSort3Way", ints(n), 0x5eedL));
            case 9 -> consume(call("com.handbook.dsa.m09.HeapSort", "sortInPlace", ints(n)));
            case 10 -> consume(call("com.handbook.dsa.m10.LinearSorters", "radixSortInt32", ints(n)));
            case 11 -> consume(call("com.handbook.dsa.m11.SelectionAlgorithms", "medianOfMediansSelect", ints(n), n / 2));
            case 12 -> {
                List<List<Integer>> runs = new ArrayList<>();
                for (int r = 0; r < 4; r++) {
                    List<Integer> run = new ArrayList<>();
                    for (int i = r; i < n; i += 4) run.add(i);
                    runs.add(run);
                }
                consume(call("com.handbook.dsa.m12.ExternalMergeSorter", "kWayMerge", runs));
            }
            case 13 -> insertTree("com.handbook.dsa.m13.OrderStatisticBst", n);
            case 14 -> insertTree("com.handbook.dsa.m14.AvlTree", n);
            case 15 -> insertTree("com.handbook.dsa.m15.RedBlackTree", n);
            case 16 -> {
                Object tree = construct("com.handbook.dsa.m16.BPlusTree", 3);
                for (int i = 0; i < n; i++) call(tree, "put", i, i);
                consume(call(tree, "size"));
            }
            case 17 -> {
                Object tree = construct("com.handbook.dsa.m17.LazySegmentTree", longs(n));
                consume(call(tree, "querySum", 0, n - 1));
            }
            case 18 -> {
                Object trie = construct("com.handbook.dsa.m18.RadixTree");
                for (int i = 0; i < n; i++) call(trie, "put", key(i), i);
                consume(call(trie, "size"));
            }
            case 19 -> consume(call("com.handbook.dsa.m19.DpBasics", "editDistance", text(n, 0), text(n, 1)));
            case 20 -> consume(call("com.handbook.dsa.m20.AdvancedDp", "matrixChainOrder", dims(n)));
            case 21 -> consume(call("com.handbook.dsa.m21.GreedyMatroid", "maxNonOverlappingIntervals", intervals(n)));
            case 22 -> consume(call("com.handbook.dsa.m22.BacktrackingSolvers", "countNQueens", n));
            case 23 -> consume(call("com.handbook.dsa.m23.LinearSearchAlgorithms", "lowerBound", sorted(n), n / 2));
            case 24 -> consume(call("com.handbook.dsa.m24.DpOptimizations", "meetInTheMiddleMaxSubsetSum", longs(n), (long) n * n));
            case 25 -> {
                List<Object> edges = new ArrayList<>();
                for (int i = 0; i + 1 < n; i++) edges.add(record("com.handbook.dsa.graph.CsrGraph$Edge", i, i + 1));
                Object graph = call("com.handbook.dsa.graph.CsrGraph", "buildDirected", n, edges);
                consume(call(graph, "bfsShortestPath", 0));
            }
            case 26 -> consume(call("com.handbook.dsa.directed.DirectedGraphAlgorithms", "tarjanScc", n, directedEdges(n)));
            case 27 -> consume(call("com.handbook.dsa.mst.MstDsuAlgorithms", "kruskalMst", n, weightedEdges(n)));
            case 28 -> consume(call("com.handbook.dsa.sssp.ShortestPathAlgorithms", "dijkstra", n, weightedDirectedEdges(n), 0));
            case 29 -> consume(call("com.handbook.dsa.apsp.AllPairsAlgorithms", "floydWarshall", n, apspEdges(n)));
            case 30 -> {
                Object flow = construct("com.handbook.dsa.flow.NetworkFlowAlgorithms$DinicSolver", n);
                for (int i = 0; i + 1 < n; i++) call(flow, "addEdge", i, i + 1, 1L);
                consume(call(flow, "maxFlow", 0, n - 1));
            }
            case 31 -> consume(call("com.handbook.dsa.stringmatch.StringMatcher", "kmpSearch", text(n, 0), "aba"));
            case 32 -> {
                List<String> patterns = List.of("aba", "bab", "caba", "ab");
                Object automaton = call("com.handbook.dsa.advstring.AhoCorasickAutomaton", "build", patterns);
                consume(call(automaton, "findAllMatches", text(n, 0)));
            }
            case 33 -> consume(call("com.handbook.dsa.geometry.GeometryAlgorithms", "convexHullAndrew", points(n)));
            case 34 -> {
                Object filter = construct("com.handbook.dsa.probabilistic.ProbabilisticStructures$BloomFilter", n, 0.01);
                for (int i = 0; i < n; i++) call(filter, "add", key(i));
                consume(call(filter, "mightContain", key(n / 2)));
            }
            case 35 -> {
                Object ring = construct("com.handbook.dsa.distributed.DistributedStructures$ConsistentHashRing", 4);
                int nodes = Math.max(1, n / 8);
                for (int i = 0; i < nodes; i++) call(ring, "addNode", "node-" + i);
                for (int i = 0; i < n; i++) consume(call(ring, "getNode", key(i)));
            }
            case 36 -> {
                Object tree = construct("com.handbook.dsa.persistent.PersistentStructures$PersistentSegmentTree", longs(n));
                for (int i = 0; i < n; i++) consume(call(tree, "update", 0, i, (long) i));
                consume(call(tree, "rangeSum", n, 0, n - 1));
            }
            case 37 -> consume(call("com.handbook.dsa.complexity.PolynomialVerifiers", "verifySubsetSum", longs(n), 0L, new int[0]));
            case 38 -> consume(call("com.handbook.dsa.reductions.PolynomialReductions", "reduceThreeSatToClique", clauses(n)));
            case 39 -> consume(call("com.handbook.dsa.approximation.ApproximationAlgorithms", "vertexCover2Approx", n, undirectedEdges(n)));
            case 40 -> consume(call("com.handbook.dsa.randomized.RandomizedOnlineAlgorithms", "lruPagingMisses", Math.max(1, n / 4), ints(n)));
            case 41 -> consume(call("com.handbook.dsa.parallel.ParallelAndLockFree", "parallelMergeSort", ints(n), Math.max(2, n / 8)));
            case 42 -> {
                Class<?> pointsType = Class.forName("com.handbook.dsa.jvmperf.JvmPerfKernels$PointsSoA");
                Object soa = record(pointsType, doubles(n), doubles(n));
                consume(call("com.handbook.dsa.jvmperf.JvmPerfKernels", "sumSquaredDistancesSoA", soa, 0.0, 0.0));
            }
            default -> throw new IllegalArgumentException("Unknown lab " + lab);
        }
    }

    private static void insertTree(String className, int n) throws Exception {
        Object tree = construct(className);
        for (int i = 0; i < n; i++) call(tree, "insert", i, i);
        consume(call(tree, "size"));
    }

    private static int[] ints(int n) {
        int[] values = new int[n];
        for (int i = 0; i < n; i++) values[i] = (i * 37 + 11) % Math.max(1, n);
        return values;
    }

    private static int[] sorted(int n) {
        int[] values = new int[n];
        for (int i = 0; i < n; i++) values[i] = i;
        return values;
    }

    private static long[] longs(int n) {
        long[] values = new long[n];
        for (int i = 0; i < n; i++) values[i] = (i * 31L + 7) % Math.max(1, n);
        return values;
    }

    private static double[] doubles(int n) {
        double[] values = new double[n];
        for (int i = 0; i < n; i++) values[i] = (i * 17L % 101) / 101.0;
        return values;
    }

    private static int[] dims(int n) {
        int[] values = new int[Math.max(2, n)];
        for (int i = 0; i < values.length; i++) values[i] = 2 + i % 7;
        return values;
    }

    private static String text(int n, int phase) {
        StringBuilder value = new StringBuilder(n);
        for (int i = 0; i < n; i++) value.append("abac".charAt((i + phase) % 4));
        return value.toString();
    }

    private static String key(int i) {
        return "key-" + String.format("%08d", i);
    }

    private static Object intervals(int n) throws Exception {
        Class<?> type = Class.forName("com.handbook.dsa.m21.GreedyMatroid$Interval");
        Object values = java.lang.reflect.Array.newInstance(type, n);
        for (int i = 0; i < n; i++) java.lang.reflect.Array.set(values, i, record(type, i * 2, i * 2 + 1));
        return values;
    }

    private static List<Object> directedEdges(int n) throws Exception {
        List<Object> edges = new ArrayList<>();
        for (int i = 0; i + 1 < n; i++) edges.add(record("com.handbook.dsa.directed.DirectedGraphAlgorithms$Edge", i, i + 1));
        return edges;
    }

    private static List<Object> weightedEdges(int n) throws Exception {
        List<Object> edges = new ArrayList<>();
        for (int i = 0; i + 1 < n; i++) edges.add(record("com.handbook.dsa.mst.MstDsuAlgorithms$WeightedEdge", i, i + 1, (long) i + 1));
        return edges;
    }

    private static List<Object> weightedDirectedEdges(int n) throws Exception {
        List<Object> edges = new ArrayList<>();
        for (int i = 0; i + 1 < n; i++) edges.add(record("com.handbook.dsa.sssp.ShortestPathAlgorithms$DirectedWeightedEdge", i, i + 1, (long) i + 1));
        return edges;
    }

    private static List<Object> apspEdges(int n) throws Exception {
        List<Object> edges = new ArrayList<>();
        for (int i = 0; i + 1 < n; i++) edges.add(record("com.handbook.dsa.apsp.AllPairsAlgorithms$DirectedEdge", i, i + 1, (long) i + 1));
        return edges;
    }

    private static List<Object> undirectedEdges(int n) throws Exception {
        List<Object> edges = new ArrayList<>();
        for (int i = 0; i + 1 < n; i++) edges.add(record("com.handbook.dsa.approximation.ApproximationAlgorithms$Edge", i, i + 1));
        return edges;
    }

    private static List<Object> points(int n) throws Exception {
        List<Object> values = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            long x = i;
            long y = (long) i * i - n;
            values.add(record("com.handbook.dsa.geometry.GeometryAlgorithms$Point2D", x, y));
        }
        return values;
    }

    private static List<Object> clauses(int n) throws Exception {
        List<Object> values = new ArrayList<>();
        for (int i = 0; i < n; i++) values.add(record("com.handbook.dsa.reductions.PolynomialReductions$ThreeClause", 1, 2, -3));
        return values;
    }

    private static Object record(String className, Object... args) throws Exception {
        return record(Class.forName(className), args);
    }

    private static Object record(Class<?> type, Object... args) throws Exception {
        return construct(type, args);
    }

    private static Object construct(String className, Object... args) throws Exception {
        return construct(Class.forName(className), args);
    }

    private static Object construct(Class<?> type, Object... args) throws Exception {
        String key = signature(type, "<init>", args);
        Constructor<?> constructor = CONSTRUCTORS.get(key);
        if (constructor == null) {
            for (Constructor<?> candidate : type.getConstructors()) {
                if (matches(candidate.getParameterTypes(), args)) {
                    constructor = candidate;
                    CONSTRUCTORS.put(key, candidate);
                    break;
                }
            }
        }
        if (constructor == null) throw new NoSuchMethodException("No matching constructor for " + type.getName());
        return constructor.newInstance(args);
    }

    private static Object call(String className, String name, Object... args) throws Exception {
        return call(Class.forName(className), null, name, args);
    }

    private static Object call(Object target, String name, Object... args) throws Exception {
        return call(target.getClass(), target, name, args);
    }

    private static Object call(Class<?> type, Object target, String name, Object... args) throws Exception {
        String key = signature(type, name, args) + ":" + (target == null ? "static" : "instance");
        Method method = METHODS.get(key);
        if (method == null) {
            for (Method candidate : type.getMethods()) {
                if (candidate.getName().equals(name) && matches(candidate.getParameterTypes(), args)
                        && (target == null) == Modifier.isStatic(candidate.getModifiers())) {
                    method = candidate;
                    METHODS.put(key, candidate);
                    break;
                }
            }
        }
        if (method == null) throw new NoSuchMethodException("No matching method " + type.getName() + "." + name);
        return method.invoke(target, args);
    }

    private static String signature(Class<?> type, String name, Object[] args) {
        StringBuilder key = new StringBuilder(type.getName()).append('#').append(name);
        for (Object arg : args) key.append(':').append(arg == null ? "null" : arg.getClass().getName());
        return key.toString();
    }

    private static boolean matches(Class<?>[] parameters, Object[] args) {
        if (parameters.length != args.length) return false;
        for (int i = 0; i < parameters.length; i++) {
            if (args[i] == null) {
                if (parameters[i].isPrimitive()) return false;
            } else if (!wrap(parameters[i]).isAssignableFrom(args[i].getClass())) {
                return false;
            }
        }
        return true;
    }

    private static Class<?> wrap(Class<?> type) {
        if (!type.isPrimitive()) return type;
        if (type == int.class) return Integer.class;
        if (type == long.class) return Long.class;
        if (type == double.class) return Double.class;
        if (type == boolean.class) return Boolean.class;
        if (type == byte.class) return Byte.class;
        if (type == short.class) return Short.class;
        if (type == char.class) return Character.class;
        if (type == float.class) return Float.class;
        return type;
    }

    private static void consume(Object value) {
        blackhole ^= Objects.hashCode(value);
    }
}
