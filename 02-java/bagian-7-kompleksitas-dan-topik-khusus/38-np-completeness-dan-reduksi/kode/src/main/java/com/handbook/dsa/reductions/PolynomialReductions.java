package com.handbook.dsa.reductions;

import java.util.List;

/**
 * Reduksi polinomial formal:
 * 3-SAT <=p CLIQUE <=p VERTEX-COVER
 * dilengkapi oracle brute-force untuk memverifikasi ekuivalensi instans kecil.
 */
public final class PolynomialReductions {
    public record ThreeClause(int l1, int l2, int l3) {
        public int literalAt(int pos) {
            return switch (pos) {
                case 0 -> l1;
                case 1 -> l2;
                case 2 -> l3;
                default -> throw new IllegalArgumentException("Posisi literal harus 0, 1, atau 2.");
            };
        }
    }

    public record UndirectedGraph(int vertexCount, boolean[][] adj) {}

    public record CliqueInstance(UndirectedGraph graph, int k) {}

    public record VertexCoverInstance(UndirectedGraph graph, int k) {}

    private PolynomialReductions() {}

    /**
     * Mereduksi instans 3-SAT dengan m klausa menjadi CLIQUE dengan 3m simpul dan target k = m.
     */
    public static CliqueInstance reduceThreeSatToClique(List<ThreeClause> clauses) {
        if (clauses == null || clauses.isEmpty()) {
            throw new IllegalArgumentException("Daftar klausa tidak boleh kosong.");
        }
        int m = clauses.size();
        int n = 3 * m;
        boolean[][] adj = new boolean[n][n];

        for (int i = 0; i < m; i++) {
            ThreeClause ci = clauses.get(i);
            for (int p = 0; p < 3; p++) {
                int u = 3 * i + p;
                int litU = ci.literalAt(p);
                for (int j = i + 1; j < m; j++) {
                    ThreeClause cj = clauses.get(j);
                    for (int q = 0; q < 3; q++) {
                        int v = 3 * j + q;
                        int litV = cj.literalAt(q);
                        if (litU != -litV) {
                            adj[u][v] = true;
                            adj[v][u] = true;
                        }
                    }
                }
            }
        }
        return new CliqueInstance(new UndirectedGraph(n, adj), m);
    }

    /**
     * Mereduksi instans CLIQUE(G, k) menjadi VERTEX-COVER(G_bar, |V| - k).
     */
    public static VertexCoverInstance reduceCliqueToVertexCover(CliqueInstance instance) {
        int n = instance.graph().vertexCount();
        boolean[][] orig = instance.graph().adj();
        boolean[][] comp = new boolean[n][n];
        for (int u = 0; u < n; u++) {
            for (int v = u + 1; v < n; v++) {
                if (!orig[u][v]) {
                    comp[u][v] = true;
                    comp[v][u] = true;
                }
            }
        }
        return new VertexCoverInstance(new UndirectedGraph(n, comp), n - instance.k());
    }

    public static boolean solveThreeSatBruteForce(int numVars, List<ThreeClause> clauses) {
        if (numVars <= 0 || numVars > 20) {
            throw new IllegalArgumentException("numVars harus di antara 1..20 untuk oracle.");
        }
        int total = 1 << numVars;
        for (int mask = 0; mask < total; mask++) {
            boolean allOk = true;
            for (ThreeClause c : clauses) {
                if (!evalLit(c.l1(), mask) && !evalLit(c.l2(), mask) && !evalLit(c.l3(), mask)) {
                    allOk = false;
                    break;
                }
            }
            if (allOk) {
                return true;
            }
        }
        return false;
    }

    public static boolean hasCliqueBruteForce(CliqueInstance instance) {
        int n = instance.graph().vertexCount();
        int k = instance.k();
        if (k <= 0) {
            return true;
        }
        if (k > n) {
            return false;
        }
        return searchClique(instance.graph().adj(), n, k, 0, new int[k], 0);
    }

    public static boolean hasVertexCoverBruteForce(VertexCoverInstance instance) {
        int n = instance.graph().vertexCount();
        int k = instance.k();
        if (k < 0) {
            return false;
        }
        if (k >= n) {
            return true;
        }
        boolean[][] adj = instance.graph().adj();
        int total = 1 << n;
        for (int mask = 0; mask < total; mask++) {
            if (Integer.bitCount(mask) > k) {
                continue;
            }
            boolean coversAll = true;
            for (int u = 0; u < n && coversAll; u++) {
                for (int v = u + 1; v < n; v++) {
                    if (adj[u][v] && ((mask & (1 << u)) == 0) && ((mask & (1 << v)) == 0)) {
                        coversAll = false;
                        break;
                    }
                }
            }
            if (coversAll) {
                return true;
            }
        }
        return false;
    }

    private static boolean evalLit(int lit, int mask) {
        int idx = Math.abs(lit) - 1;
        boolean val = ((mask >> idx) & 1) != 0;
        return lit > 0 ? val : !val;
    }

    private static boolean searchClique(
            boolean[][] adj, int n, int k, int start, int[] chosen, int depth) {
        if (depth == k) {
            return true;
        }
        if (n - start < k - depth) {
            return false;
        }
        for (int v = start; v < n; v++) {
            boolean ok = true;
            for (int i = 0; i < depth; i++) {
                if (!adj[v][chosen[i]]) {
                    ok = false;
                    break;
                }
            }
            if (ok) {
                chosen[depth] = v;
                if (searchClique(adj, n, k, v + 1, chosen, depth + 1)) {
                    return true;
                }
            }
        }
        return false;
    }
}
