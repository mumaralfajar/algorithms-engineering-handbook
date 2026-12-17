using NpReductionLab;
using Xunit;

namespace NpReductionLab.Tests;

public sealed class PolynomialReductionTests
{
    [Fact]
    public void ReductionChain_ThreeSatToCliqueToVertexCoverPreservesYesAndNo()
    {
        var instances = new ThreeSatInstance[]
        {
            // Satisfiable: x1=true, x2=false, x3=true
            new(3, [[1, 2, 3], [-1, -2, 3], [1, -2, -3]]),
            // Unsatisfiable: (x1) & (-x1)
            new(2, [[1, 1, 1], [-1, -1, -1], [1, 2, -2]]),
            // Satisfiable 3 klausa
            new(3, [[1, -2, 3], [-1, 2, 3], [-1, -2, -3]]),
        };

        foreach (var sat in instances)
        {
            bool satAns = PolynomialReductions.IsSatisfiableBruteForce(sat);
            var clique = PolynomialReductions.ReduceThreeSatToClique(sat);
            var vc = PolynomialReductions.ReduceCliqueToVertexCover(clique);

            Assert.Equal(satAns, PolynomialReductions.HasCliqueBruteForce(clique));
            Assert.Equal(satAns, PolynomialReductions.HasVertexCoverBruteForce(vc));
        }
    }
}
