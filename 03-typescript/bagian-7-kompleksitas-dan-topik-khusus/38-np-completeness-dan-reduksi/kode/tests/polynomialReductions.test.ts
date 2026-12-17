import { describe, expect, it } from 'vitest';
import {
  hasCliqueBruteForce,
  hasVertexCoverBruteForce,
  reduceCliqueToVertexCover,
  reduceThreeSatToClique,
  solveThreeSatBruteForce,
  type ThreeClause,
} from '../src/polynomialReductions.js';

describe('PolynomialReductions', () => {
  it('mempertahankan ekuivalensi pada formula 3-SAT satisfiable', () => {
    const clauses: ThreeClause[] = [
      [1, 2, 3],
      [-1, 2, -3],
      [1, -2, 3],
    ];
    expect(solveThreeSatBruteForce(3, clauses)).toBe(true);

    const clique = reduceThreeSatToClique(clauses);
    expect(clique.graph.vertexCount).toBe(9);
    expect(clique.k).toBe(3);
    expect(hasCliqueBruteForce(clique)).toBe(true);

    const vc = reduceCliqueToVertexCover(clique);
    expect(vc.k).toBe(6);
    expect(hasVertexCoverBruteForce(vc)).toBe(true);
  });

  it('mempertahankan ekuivalensi pada formula 3-SAT unsatisfiable', () => {
    const unsat: ThreeClause[] = [
      [1, 1, 1],
      [-1, -1, -1],
    ];
    expect(solveThreeSatBruteForce(1, unsat)).toBe(false);

    const clique = reduceThreeSatToClique(unsat);
    expect(hasCliqueBruteForce(clique)).toBe(false);

    const vc = reduceCliqueToVertexCover(clique);
    expect(hasVertexCoverBruteForce(vc)).toBe(false);
  });
});
