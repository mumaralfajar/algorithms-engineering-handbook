package com.handbook.dsa.complexity;

import java.util.List;

/**
 * Verifier waktu polinomial untuk masalah keputusan NP klasik:
 * Hamiltonian Cycle, Subset Sum, dan Boolean SAT (CNF).
 */
public final class PolynomialVerifiers {
    public record Clause(int[] literals) {
        public Clause {
            if (literals == null || literals.length == 0) {
                throw new IllegalArgumentException("Klausa tidak boleh kosong.");
            }
            literals = literals.clone();
        }
    }

    private PolynomialVerifiers() {}

    /**
     * Memverifikasi sertifikat Hamiltonian Cycle dalam waktu O(V).
     */
    public static boolean verifyHamiltonianCycle(
            int vertexCount, boolean[][] adjacency, int[] cycle) {
        if (vertexCount <= 0 || adjacency == null || adjacency.length != vertexCount || cycle == null) {
            return false;
        }
        if (cycle.length != vertexCount) {
            return false;
        }
        for (int i = 0; i < vertexCount; i++) {
            if (adjacency[i] == null || adjacency[i].length != vertexCount) {
                return false;
            }
        }

        boolean[] visited = new boolean[vertexCount];
        for (int i = 0; i < vertexCount; i++) {
            int u = cycle[i];
            if (u < 0 || u >= vertexCount || visited[u]) {
                return false;
            }
            visited[u] = true;

            int v = cycle[(i + 1) % vertexCount];
            if (v < 0 || v >= vertexCount || !adjacency[u][v]) {
                return false;
            }
        }
        return true;
    }

    /**
     * Memverifikasi sertifikat Subset Sum dalam waktu O(|S|) dengan penjumlahan aman overflow.
     */
    public static boolean verifySubsetSum(long[] numbers, long target, int[] chosenIndices) {
        if (numbers == null || chosenIndices == null) {
            return false;
        }
        boolean[] used = new boolean[numbers.length];
        long sum = 0;
        for (int idx : chosenIndices) {
            if (idx < 0 || idx >= numbers.length || used[idx]) {
                return false;
            }
            used[idx] = true;
            try {
                sum = Math.addExact(sum, numbers[idx]);
            } catch (ArithmeticException ex) {
                return false;
            }
        }
        return sum == target;
    }

    /**
     * Memverifikasi sertifikat assignment Boolean SAT dalam format CNF.
     * Literal positif +k menyatakan variabel ke-(k-1) bernilai true;
     * literal negatif -k menyatakan negasinya.
     */
    public static boolean verifySatAssignment(
            int numVars, List<Clause> cnf, boolean[] assignment) {
        if (numVars <= 0 || cnf == null || assignment == null || assignment.length != numVars) {
            return false;
        }
        for (Clause clause : cnf) {
            boolean clauseSatisfied = false;
            for (int lit : clause.literals()) {
                if (lit == 0) {
                    return false;
                }
                int varIdx = Math.abs(lit) - 1;
                if (varIdx >= numVars) {
                    return false;
                }
                boolean val = assignment[varIdx];
                if ((lit > 0 && val) || (lit < 0 && !val)) {
                    clauseSatisfied = true;
                    break;
                }
            }
            if (!clauseSatisfied) {
                return false;
            }
        }
        return true;
    }
}
