package com.handbook.dsa.advstring;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public final class AhoCorasickAutomaton {
    public record PatternMatch(int startIndex, int patternIndex) {}

    private static final class Node {
        final Map<Character, Integer> next = new HashMap<>();
        int fail;
        int outputLink;
        final List<Integer> patternIds = new ArrayList<>();
    }

    private final List<Node> nodes = new ArrayList<>();
    private final int[] patternLengths;

    private AhoCorasickAutomaton(int[] patternLengths) {
        this.patternLengths = patternLengths;
        this.nodes.add(new Node());
    }

    public static AhoCorasickAutomaton build(List<String> patterns) {
        int[] lengths = new int[patterns.size()];
        AhoCorasickAutomaton ac = new AhoCorasickAutomaton(lengths);

        for (int pIdx = 0; pIdx < patterns.size(); pIdx++) {
            String pat = patterns.get(pIdx);
            lengths[pIdx] = pat.length();
            if (pat.isEmpty()) continue;

            int cur = 0;
            for (int i = 0; i < pat.length(); i++) {
                char ch = pat.charAt(i);
                Integer next = ac.nodes.get(cur).next.get(ch);
                if (next == null) {
                    next = ac.nodes.size();
                    ac.nodes.add(new Node());
                    ac.nodes.get(cur).next.put(ch, next);
                }
                cur = next;
            }
            ac.nodes.get(cur).patternIds.add(pIdx);
        }

        ArrayDeque<Integer> queue = new ArrayDeque<>();
        for (int child : ac.nodes.get(0).next.values()) {
            ac.nodes.get(child).fail = 0;
            ac.nodes.get(child).outputLink = 0;
            queue.add(child);
        }

        while (!queue.isEmpty()) {
            int u = queue.poll();
            for (var entry : ac.nodes.get(u).next.entrySet()) {
                char ch = entry.getKey();
                int v = entry.getValue();
                int f = ac.nodes.get(u).fail;
                while (f != 0 && !ac.nodes.get(f).next.containsKey(ch)) {
                    f = ac.nodes.get(f).fail;
                }
                int failTarget = ac.nodes.get(f).next.getOrDefault(ch, 0);
                ac.nodes.get(v).fail = failTarget;
                ac.nodes.get(v).outputLink = !ac.nodes.get(failTarget).patternIds.isEmpty()
                        ? failTarget
                        : ac.nodes.get(failTarget).outputLink;
                queue.add(v);
            }
        }

        return ac;
    }

    public List<PatternMatch> findAllMatches(String text) {
        List<PatternMatch> results = new ArrayList<>();
        int state = 0;

        for (int i = 0; i < text.length(); i++) {
            char ch = text.charAt(i);
            while (state != 0 && !nodes.get(state).next.containsKey(ch)) {
                state = nodes.get(state).fail;
            }
            state = nodes.get(state).next.getOrDefault(ch, 0);

            for (int out = state; out != 0; out = nodes.get(out).outputLink) {
                for (int pIdx : nodes.get(out).patternIds) {
                    results.add(new PatternMatch(i - patternLengths[pIdx] + 1, pIdx));
                }
            }
        }

        results.sort(Comparator.comparingInt(PatternMatch::startIndex)
                .thenComparingInt(PatternMatch::patternIndex));
        return results;
    }
}
