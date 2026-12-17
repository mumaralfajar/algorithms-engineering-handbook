package com.handbook.dsa.m22;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public final class BacktrackingSolvers {
    private BacktrackingSolvers() {}

    public record BnBResult(int bestValue, long visitedNodes) {}

    public static int countNQueens(int n) {
        if (n < 1 || n > 15) throw new IllegalArgumentException("n di luar [1, 15]");
        int fullMask = (1 << n) - 1;
        return dfsQueens(0, 0, 0, fullMask);
    }

    private static int dfsQueens(int cols, int d1, int d2, int fullMask) {
        if (cols == fullMask) return 1;
        int avail = fullMask & ~(cols | d1 | d2);
        int sum = 0;
        while (avail != 0) {
            int bit = avail & -avail;
            avail -= bit;
            sum += dfsQueens(cols | bit, (d1 | bit) << 1, (d2 | bit) >> 1, fullMask);
        }
        return sum;
    }

    public static boolean solveSudoku(int[][] board) {
        int[] row = new int[9], col = new int[9], box = new int[9];
        List<int[]> empties = new ArrayList<>();
        for (int r = 0; r < 9; r++) {
            for (int c = 0; c < 9; c++) {
                int v = board[r][c];
                if (v == 0) empties.add(new int[]{r, c});
                else {
                    int bit = 1 << v;
                    int b = (r / 3) * 3 + (c / 3);
                    if (((row[r] | col[c] | box[b]) & bit) != 0) return false;
                    row[r] |= bit; col[c] |= bit; box[b] |= bit;
                }
            }
        }
        return searchSudoku(board, empties, 0, row, col, box);
    }

    private static boolean searchSudoku(
            int[][] board, List<int[]> empties, int placed, int[] row, int[] col, int[] box) {
        if (placed == empties.size()) return true;
        int bestIdx = -1, bestCand = 0, minChoices = 10;
        for (int i = placed; i < empties.size(); i++) {
            int r = empties.get(i)[0], c = empties.get(i)[1];
            int b = (r / 3) * 3 + (c / 3);
            int cand = 0b11_1111_1110 & ~(row[r] | col[c] | box[b]);
            int choices = Integer.bitCount(cand);
            if (choices < minChoices) {
                minChoices = choices; bestIdx = i; bestCand = cand;
                if (choices == 0) return false;
                if (choices == 1) break;
            }
        }
        var tmp = empties.get(placed);
        empties.set(placed, empties.get(bestIdx));
        empties.set(bestIdx, tmp);

        int rr = empties.get(placed)[0], cc = empties.get(placed)[1];
        int bb = (rr / 3) * 3 + (cc / 3);
        for (int d = 1; d <= 9; d++) {
            int bit = 1 << d;
            if ((bestCand & bit) == 0) continue;
            board[rr][cc] = d; row[rr] |= bit; col[cc] |= bit; box[bb] |= bit;
            if (searchSudoku(board, empties, placed + 1, row, col, box)) return true;
            board[rr][cc] = 0; row[rr] &= ~bit; col[cc] &= ~bit; box[bb] &= ~bit;
        }
        tmp = empties.get(placed);
        empties.set(placed, empties.get(bestIdx));
        empties.set(bestIdx, tmp);
        return false;
    }

    private record Item(int w, int v, double ratio) {}

    public static BnBResult branchAndBoundKnapsack(int[] weights, int[] values, int capacity) {
        int n = weights.length;
        Item[] items = new Item[n];
        for (int i = 0; i < n; i++) {
            items[i] = new Item(weights[i], values[i], weights[i] == 0 ? Double.MAX_VALUE : (double) values[i] / weights[i]);
        }
        Arrays.sort(items, (a, b) -> Double.compare(b.ratio(), a.ratio()));
        int[] best = new int[1];
        long[] visited = new long[1];
        dfsBnb(items, capacity, 0, 0, 0, best, visited);
        return new BnBResult(best[0], visited[0]);
    }

    private static double upperBound(Item[] items, int cap, int idx, int curW, int curV) {
        double bound = curV;
        int rem = cap - curW;
        for (int i = idx; i < items.length && rem > 0; i++) {
            if (items[i].w() <= rem) { rem -= items[i].w(); bound += items[i].v(); }
            else { bound += items[i].ratio() * rem; break; }
        }
        return bound;
    }

    private static void dfsBnb(Item[] items, int cap, int idx, int curW, int curV, int[] best, long[] visited) {
        visited[0]++;
        if (curV > best[0]) best[0] = curV;
        if (idx == items.length) return;
        if (upperBound(items, cap, idx, curW, curV) <= best[0]) return;
        if (curW + items[idx].w() <= cap) {
            dfsBnb(items, cap, idx + 1, curW + items[idx].w(), curV + items[idx].v(), best, visited);
        }
        if (upperBound(items, cap, idx + 1, curW, curV) > best[0]) {
            dfsBnb(items, cap, idx + 1, curW, curV, best, visited);
        }
    }
}
