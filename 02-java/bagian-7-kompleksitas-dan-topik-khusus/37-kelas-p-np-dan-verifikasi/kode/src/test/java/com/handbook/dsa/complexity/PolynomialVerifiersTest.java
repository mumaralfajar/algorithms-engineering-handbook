package com.handbook.dsa.complexity;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class PolynomialVerifiersTest {

    @Test
    void hamiltonianCycleVerifierAcceptsValidAndRejectsInvalid() {
        boolean[][] adj = new boolean[4][4];
        int[][] edges = {{0, 1}, {1, 2}, {2, 3}, {3, 0}, {0, 2}};
        for (int[] e : edges) {
            adj[e[0]][e[1]] = true;
            adj[e[1]][e[0]] = true;
        }

        assertTrue(PolynomialVerifiers.verifyHamiltonianCycle(4, adj, new int[] {0, 1, 2, 3}));
        // Duplikat simpul
        assertFalse(PolynomialVerifiers.verifyHamiltonianCycle(4, adj, new int[] {0, 1, 2, 1}));
        // Sisi penutup (3 -> 1) tidak ada
        assertFalse(PolynomialVerifiers.verifyHamiltonianCycle(4, adj, new int[] {0, 2, 3, 1}));
        // Panjang tidak sesuai
        assertFalse(PolynomialVerifiers.verifyHamiltonianCycle(4, adj, new int[] {0, 1, 2}));
    }

    @Test
    void subsetSumVerifierAcceptsValidAndRejectsDuplicateOrWrongSum() {
        long[] nums = {3, 7, 1, 8, 5};
        assertTrue(PolynomialVerifiers.verifySubsetSum(nums, 11, new int[] {0, 3}));
        assertTrue(PolynomialVerifiers.verifySubsetSum(nums, 0, new int[] {}));
        // Indeks duplikat ditolak
        assertFalse(PolynomialVerifiers.verifySubsetSum(nums, 6, new int[] {0, 0}));
        // Jumlah salah (3 + 7 = 10 != 99)
        assertFalse(PolynomialVerifiers.verifySubsetSum(nums, 99, new int[] {0, 1}));
        // Indeks di luar batas
        assertFalse(PolynomialVerifiers.verifySubsetSum(nums, 3, new int[] {5}));
    }

    @Test
    void satAssignmentVerifierChecksAllClauses() {
        List<PolynomialVerifiers.Clause> cnf = List.of(
                new PolynomialVerifiers.Clause(new int[] {1, -2}),
                new PolynomialVerifiers.Clause(new int[] {2, 3}),
                new PolynomialVerifiers.Clause(new int[] {-1, -3})
        );
        // x1=true, x2=true, x3=false -> (T or F) & (T or F) & (F or T) = true
        assertTrue(PolynomialVerifiers.verifySatAssignment(3, cnf, new boolean[] {true, true, false}));
        // x1=true, x2=true, x3=true -> klausa ke-3 (-1, -3) gagal
        assertFalse(PolynomialVerifiers.verifySatAssignment(3, cnf, new boolean[] {true, true, true}));
        // Panjang assignment tidak cocok
        assertFalse(PolynomialVerifiers.verifySatAssignment(3, cnf, new boolean[] {true, false}));
    }
}
