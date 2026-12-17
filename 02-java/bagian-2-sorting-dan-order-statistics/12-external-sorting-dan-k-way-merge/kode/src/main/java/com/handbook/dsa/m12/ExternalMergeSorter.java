package com.handbook.dsa.m12;

import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.PriorityQueue;

public final class ExternalMergeSorter {
    private record RunCursor(int value, int runIndex, int elemIndex) {}
    private record StreamCursor(int value, int runIndex) {}

    private ExternalMergeSorter() {}

    public static List<Integer> kWayMerge(List<List<Integer>> sortedRuns) {
        PriorityQueue<RunCursor> pq = new PriorityQueue<>(Comparator.comparingInt(RunCursor::value));
        int total = 0;
        for (int r = 0; r < sortedRuns.size(); r++) {
            List<Integer> run = sortedRuns.get(r);
            total += run.size();
            if (!run.isEmpty()) {
                pq.add(new RunCursor(run.get(0), r, 0));
            }
        }
        List<Integer> result = new ArrayList<>(total);
        while (!pq.isEmpty()) {
            RunCursor cur = pq.poll();
            result.add(cur.value());
            int nextIdx = cur.elemIndex() + 1;
            List<Integer> run = sortedRuns.get(cur.runIndex());
            if (nextIdx < run.size()) {
                pq.add(new RunCursor(run.get(nextIdx), cur.runIndex(), nextIdx));
            }
        }
        return result;
    }

    public static int externalSortFile(Path inputPath, Path outputPath, int maxIntegersPerRun) throws IOException {
        if (maxIntegersPerRun <= 0) throw new IllegalArgumentException("maxIntegersPerRun <= 0");
        Path tempDir = Files.createTempDirectory("ext-sort-java-");
        List<Path> runFiles = new ArrayList<>();

        try {
            try (BufferedReader reader = Files.newBufferedReader(inputPath)) {
                List<Integer> buffer = new ArrayList<>(maxIntegersPerRun);
                String line;
                while ((line = reader.readLine()) != null) {
                    String trimmed = line.trim();
                    if (trimmed.isEmpty()) continue;
                    buffer.add(Integer.parseInt(trimmed));
                    if (buffer.size() == maxIntegersPerRun) {
                        runFiles.add(writeSortedRun(tempDir, runFiles.size(), buffer));
                        buffer.clear();
                    }
                }
                if (!buffer.isEmpty()) {
                    runFiles.add(writeSortedRun(tempDir, runFiles.size(), buffer));
                }
            }

            List<BufferedReader> readers = new ArrayList<>(runFiles.size());
            PriorityQueue<StreamCursor> pq = new PriorityQueue<>(Comparator.comparingInt(StreamCursor::value));
            try {
                for (int i = 0; i < runFiles.size(); i++) {
                    BufferedReader br = Files.newBufferedReader(runFiles.get(i));
                    readers.add(br);
                    Integer nextVal = readNextInt(br);
                    if (nextVal != null) pq.add(new StreamCursor(nextVal, i));
                }
                try (BufferedWriter writer = Files.newBufferedWriter(outputPath)) {
                    while (!pq.isEmpty()) {
                        StreamCursor cur = pq.poll();
                        writer.write(Integer.toString(cur.value()));
                        writer.newLine();
                        Integer nextVal = readNextInt(readers.get(cur.runIndex()));
                        if (nextVal != null) pq.add(new StreamCursor(nextVal, cur.runIndex()));
                    }
                }
            } finally {
                for (BufferedReader br : readers) {
                    br.close();
                }
            }
            return runFiles.size();
        } finally {
            for (Path p : runFiles) Files.deleteIfExists(p);
            Files.deleteIfExists(tempDir);
        }
    }

    private static Path writeSortedRun(Path dir, int idx, List<Integer> buffer) throws IOException {
        Collections.sort(buffer);
        Path p = dir.resolve(String.format("run_%04d.tmp", idx));
        try (BufferedWriter bw = Files.newBufferedWriter(p)) {
            for (int v : buffer) {
                bw.write(Integer.toString(v));
                bw.newLine();
            }
        }
        return p;
    }

    private static Integer readNextInt(BufferedReader br) throws IOException {
        String line;
        while ((line = br.readLine()) != null) {
            String trimmed = line.trim();
            if (!trimmed.isEmpty()) return Integer.parseInt(trimmed);
        }
        return null;
    }
}
