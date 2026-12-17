package com.handbook.dsa.m06;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class CacheLocalityTest {
    @Test
    void rowMajorAndColumnMajor_ShouldProduceIdenticalSum() {
        int rows = 128, cols = 256;
        int[] mat = new int[rows * cols];
        for (int i = 0; i < mat.length; i++) mat[i] = i + 1;

        assertEquals(MatrixLayouts.sumRowMajor(mat, rows, cols), MatrixLayouts.sumColumnMajor(mat, rows, cols));
    }

    @Test
    void blockedTranspose_ShouldMatchExactTranspose() {
        int n = 97;
        int[] src = new int[n * n];
        int[] dst = new int[n * n];
        for (int i = 0; i < src.length; i++) src[i] = i;

        MatrixLayouts.blockedTranspose(src, dst, n, 32);

        for (int r = 0; r < n; r++) {
            for (int c = 0; c < n; c++) {
                assertEquals(src[r * n + c], dst[c * n + r]);
            }
        }
    }

    @Test
    void aosAndSoA_ShouldProduceIdenticalActiveSum() {
        int n = 1000;
        MatrixLayouts.ParticleRecord[] aos = new MatrixLayouts.ParticleRecord[n];
        MatrixLayouts.ParticleSoA soa = new MatrixLayouts.ParticleSoA(n);
        for (int i = 0; i < n; i++) {
            int active = (i % 3 == 0) ? 1 : 0;
            double x = i * 1.25;
            aos[i] = new MatrixLayouts.ParticleRecord(x, i, i, 2.0, active);
            soa.x[i] = x;
            soa.active[i] = active;
        }
        assertEquals(MatrixLayouts.sumActiveX_AoS(aos), MatrixLayouts.sumActiveX_SoA(soa), 1e-6);
    }

    @Test
    void reuseBufferPrefixSum_ShouldComputeExactTotal() {
        int[] data = {1, 2, 3, 4};
        int[] scratch = new int[8];
        assertEquals(20L, MatrixLayouts.reuseBufferPrefixSum(data, scratch));
    }
}
