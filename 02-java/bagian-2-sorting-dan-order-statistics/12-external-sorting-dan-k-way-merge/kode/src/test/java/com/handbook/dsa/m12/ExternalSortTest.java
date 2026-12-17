package com.handbook.dsa.m12;

import org.junit.jupiter.api.Test;
import java.io.BufferedWriter;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Arrays;
import java.util.List;
import java.util.Random;

import static org.junit.jupiter.api.Assertions.*;

class ExternalSortTest {
    @Test
    void kWayMerge_ShouldMergeUnevenAndEmptyRuns() {
        List<List<Integer>> runs = List.of(
            List.of(1, 5, 9, 20),
            List.of(),
            List.of(-3, 5, 12),
            List.of(0, 2, 100)
        );
        assertEquals(List.of(-3, 0, 1, 2, 5, 5, 9, 12, 20, 100), ExternalMergeSorter.kWayMerge(runs));
    }

    @Test
    void externalSortFile_ShouldSortDatasetAcrossMultipleDiskRuns() throws IOException {
        Path tempDir = Files.createTempDirectory("ext-sort-test-");
        Path input = tempDir.resolve("input.txt");
        Path output = tempDir.resolve("output.txt");

        try {
            Random rng = new Random(120);
            int[] data = new int[10_000];
            try (BufferedWriter bw = Files.newBufferedWriter(input)) {
                for (int i = 0; i < data.length; i++) {
                    data[i] = rng.nextInt(-50_000, 50_000);
                    bw.write(Integer.toString(data[i]));
                    bw.newLine();
                }
            }

            int runs = ExternalMergeSorter.externalSortFile(input, output, 750);
            assertEquals(14, runs);

            int[] actual = Files.readAllLines(output).stream().mapToInt(Integer::parseInt).toArray();
            Arrays.sort(data);
            assertArrayEquals(data, actual);
        } finally {
            Files.deleteIfExists(input);
            Files.deleteIfExists(output);
            Files.deleteIfExists(tempDir);
        }
    }
}
