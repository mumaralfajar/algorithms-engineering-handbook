package com.handbook.dsa.reductions;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class PolynomialReductionsTest {

    @Test
    void satisfiableThreeSatPreservesEquivalenceAcrossReductionChain() {
        // (x1 v x2 v x3) & (~x1 v x2 v ~x3) & (x1 v ~x2 v x3)
        List<PolynomialReductions.ThreeClause> clauses = List.of(
                new PolynomialReductions.ThreeClause(1, 2, 3),
                new PolynomialReductions.ThreeClause(-1, 2, -3),
                new PolynomialReductions.ThreeClause(1, -2, 3)
        );
        assertTrue(PolynomialReductions.solveThreeSatBruteForce(3, clauses));

        var clique = PolynomialReductions.reduceThreeSatToClique(clauses);
        assertEquals(9, clique.graph().vertexCount());
        assertEquals(3, clique.k());
        assertTrue(PolynomialReductions.hasCliqueBruteForce(clique));

        var vc = PolynomialReductions.reduceCliqueToVertexCover(clique);
        assertEquals(6, vc.k());
        assertTrue(PolynomialReductions.hasVertexCoverBruteForce(vc));
    }

    @Test
    void unsatisfiableThreeSatPreservesEquivalenceAcrossReductionChain() {
        // (x1 v x1 v x1) & (~x1 v ~x1 v ~x1) tidak mungkin terpenuhi
        List<PolynomialReductions.ThreeClause> unsat = List.of(
                new PolynomialReductions.ThreeClause(1, 1, 1),
                new PolynomialReductions.ThreeClause(-1, -1, -1)
        );
        assertFalse(PolynomialReductions.solveThreeSatBruteForce(1, unsat));

        var clique = PolynomialReductions.reduceThreeSatToClique(unsat);
        assertFalse(PolynomialReductions.hasCliqueBruteForce(clique));

        var vc = PolynomialReductions.reduceCliqueToVertexCover(clique);
        assertFalse(PolynomialReductions.hasVertexCoverBruteForce(vc));
    }
}
