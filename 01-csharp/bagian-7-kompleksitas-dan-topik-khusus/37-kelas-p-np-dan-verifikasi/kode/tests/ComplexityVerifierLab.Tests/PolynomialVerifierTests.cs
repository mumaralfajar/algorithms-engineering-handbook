using ComplexityVerifierLab;
using Xunit;

namespace ComplexityVerifierLab.Tests;

public sealed class PolynomialVerifierTests
{
    [Fact]
    public void VerifyHamiltonianCycle_AcceptsValidAndRejectsInvalidCertificates()
    {
        var edges = new (int, int)[] { (0, 1), (1, 2), (2, 3), (3, 0), (0, 2) };
        Assert.True(PolynomialVerifiers.VerifyHamiltonianCycle(4, edges, [0, 1, 2, 3]));
        Assert.False(PolynomialVerifiers.VerifyHamiltonianCycle(4, edges, [0, 1, 3, 2])); // edge (1,3) tak ada
        Assert.False(PolynomialVerifiers.VerifyHamiltonianCycle(4, edges, [0, 1, 2, 2])); // duplikat
    }

    [Fact]
    public void VerifySubsetSum_AcceptsValidAndRejectsDuplicateOrWrongSum()
    {
        long[] nums = [3, 7, 1, 8, 5];
        Assert.True(PolynomialVerifiers.VerifySubsetSum(nums, 11, [0, 3])); // 3 + 8 = 11
        Assert.False(PolynomialVerifiers.VerifySubsetSum(nums, 14, [1, 1])); // indeks duplikat
        Assert.False(PolynomialVerifiers.VerifySubsetSum(nums, 99, [0, 1]));
    }

    [Fact]
    public void VerifySatAssignment_ValidatesCnfClausesInLinearTime()
    {
        int[][] clauses = [[1, -2], [2, 3], [-1, -3]];
        Assert.True(PolynomialVerifiers.VerifySatAssignment(3, clauses, [true, true, false]));
        Assert.False(PolynomialVerifiers.VerifySatAssignment(3, clauses, [true, false, true]));
    }
}
