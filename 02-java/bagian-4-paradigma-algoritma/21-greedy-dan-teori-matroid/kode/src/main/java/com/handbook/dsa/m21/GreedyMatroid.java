package com.handbook.dsa.m21;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.PriorityQueue;

public final class GreedyMatroid {
    private GreedyMatroid() {}

    public record Interval(int start, int end) {}
    public record DeadlineJob(int id, int deadline, int profit) {}
    public record ScheduleResult(int totalProfit, List<Integer> jobIds) {}

    public static final class HuffmanNode implements Comparable<HuffmanNode> {
        final Character symbol;
        final int freq;
        final HuffmanNode left;
        final HuffmanNode right;

        HuffmanNode(Character symbol, int freq, HuffmanNode left, HuffmanNode right) {
            this.symbol = symbol;
            this.freq = freq;
            this.left = left;
            this.right = right;
        }

        boolean isLeaf() {
            return left == null && right == null;
        }

        @Override
        public int compareTo(HuffmanNode o) {
            return Integer.compare(this.freq, o.freq);
        }
    }

    public record HuffmanResult(HuffmanNode root, Map<Character, String> codes) {}

    public static List<Interval> maxNonOverlappingIntervals(Interval[] intervals) {
        Interval[] sorted = intervals.clone();
        Arrays.sort(sorted, Comparator.comparingInt(Interval::end).thenComparingInt(Interval::start));
        List<Interval> selected = new ArrayList<>();
        int lastEnd = Integer.MIN_VALUE;
        for (Interval iv : sorted) {
            if (iv.start() >= lastEnd) {
                selected.add(iv);
                lastEnd = iv.end();
            }
        }
        return selected;
    }

    public static HuffmanResult buildHuffmanCodes(Map<Character, Integer> frequencies) {
        if (frequencies.isEmpty()) throw new IllegalArgumentException("Frekuensi kosong");
        PriorityQueue<HuffmanNode> pq = new PriorityQueue<>();
        frequencies.entrySet().stream()
                .sorted(Map.Entry.comparingByKey())
                .forEach(e -> pq.add(new HuffmanNode(e.getKey(), e.getValue(), null, null)));

        if (pq.size() == 1) {
            HuffmanNode only = pq.poll();
            HuffmanNode root = new HuffmanNode(null, only.freq, only, null);
            return new HuffmanResult(root, Map.of(only.symbol, "0"));
        }
        while (pq.size() > 1) {
            HuffmanNode l = pq.poll();
            HuffmanNode r = pq.poll();
            pq.add(new HuffmanNode(null, l.freq + r.freq, l, r));
        }
        HuffmanNode root = pq.poll();
        Map<Character, String> codes = new HashMap<>();
        buildTable(root, "", codes);
        return new HuffmanResult(root, codes);
    }

    private static void buildTable(HuffmanNode node, String prefix, Map<Character, String> codes) {
        if (node.isLeaf()) {
            codes.put(node.symbol, prefix);
            return;
        }
        if (node.left != null) buildTable(node.left, prefix + "0", codes);
        if (node.right != null) buildTable(node.right, prefix + "1", codes);
    }

    public static String encodeHuffman(String text, Map<Character, String> codes) {
        var sb = new StringBuilder();
        for (int i = 0; i < text.length(); i++) sb.append(codes.get(text.charAt(i)));
        return sb.toString();
    }

    public static String decodeHuffman(String bits, HuffmanNode root) {
        var sb = new StringBuilder();
        HuffmanNode curr = root;
        for (int i = 0; i < bits.length(); i++) {
            curr = bits.charAt(i) == '0' ? curr.left : curr.right;
            if (curr.isLeaf()) {
                sb.append(curr.symbol);
                curr = root;
            }
        }
        return sb.toString();
    }

    public static ScheduleResult scheduleJobsWithDeadlines(DeadlineJob[] jobs) {
        DeadlineJob[] sorted = jobs.clone();
        Arrays.sort(sorted, (a, b) -> Integer.compare(b.profit(), a.profit()));
        int maxD = 0;
        for (DeadlineJob j : sorted) maxD = Math.max(maxD, j.deadline());

        int[] slots = new int[maxD + 1];
        Arrays.fill(slots, -1);
        int profit = 0;
        List<Integer> chosen = new ArrayList<>();
        for (DeadlineJob j : sorted) {
            for (int t = Math.min(maxD, j.deadline()); t >= 1; t--) {
                if (slots[t] == -1) {
                    slots[t] = j.id();
                    profit += j.profit();
                    chosen.add(j.id());
                    break;
                }
            }
        }
        return new ScheduleResult(profit, chosen);
    }
}
