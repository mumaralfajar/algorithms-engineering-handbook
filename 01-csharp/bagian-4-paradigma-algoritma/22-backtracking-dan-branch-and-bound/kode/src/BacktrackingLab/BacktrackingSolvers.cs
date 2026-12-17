namespace BacktrackingLab;

public static class BacktrackingSolvers
{
    public static int CountNQueens(int n)
    {
        if (n < 1 || n > 15) throw new ArgumentOutOfRangeException(nameof(n));
        int fullMask = (1 << n) - 1;
        int solutions = 0;

        void Dfs(int cols, int diag1, int diag2)
        {
            if (cols == fullMask)
            {
                solutions++;
                return;
            }
            int available = fullMask & ~(cols | diag1 | diag2);
            while (available != 0)
            {
                int bit = available & -available;
                available -= bit;
                Dfs(cols | bit, (diag1 | bit) << 1, (diag2 | bit) >> 1);
            }
        }

        Dfs(0, 0, 0);
        return solutions;
    }

    public static bool SolveSudoku(int[,] board)
    {
        var rowMask = new int[9];
        var colMask = new int[9];
        var boxMask = new int[9];
        var empties = new List<(int R, int C)>();

        for (int r = 0; r < 9; r++)
        {
            for (int c = 0; c < 9; c++)
            {
                int v = board[r, c];
                if (v == 0)
                {
                    empties.Add((r, c));
                }
                else
                {
                    int bit = 1 << v;
                    int b = (r / 3) * 3 + (c / 3);
                    if (((rowMask[r] | colMask[c] | boxMask[b]) & bit) != 0) return false;
                    rowMask[r] |= bit;
                    colMask[c] |= bit;
                    boxMask[b] |= bit;
                }
            }
        }

        bool Search(int placedCount)
        {
            if (placedCount == empties.Count) return true;

            // Minimum Remaining Values (MRV) heuristic
            int bestIdx = -1;
            int bestCandidates = 0;
            int minChoices = 10;
            for (int i = placedCount; i < empties.Count; i++)
            {
                var (r, c) = empties[i];
                int b = (r / 3) * 3 + (c / 3);
                int used = rowMask[r] | colMask[c] | boxMask[b];
                int candidates = 0b11_1111_1110 & ~used;
                int choices = int.PopCount(candidates);
                if (choices < minChoices)
                {
                    minChoices = choices;
                    bestIdx = i;
                    bestCandidates = candidates;
                    if (choices == 0) return false;
                    if (choices == 1) break;
                }
            }

            (empties[placedCount], empties[bestIdx]) = (empties[bestIdx], empties[placedCount]);
            var (rr, cc) = empties[placedCount];
            int bb = (rr / 3) * 3 + (cc / 3);

            for (int d = 1; d <= 9; d++)
            {
                int bit = 1 << d;
                if ((bestCandidates & bit) == 0) continue;
                board[rr, cc] = d;
                rowMask[rr] |= bit;
                colMask[cc] |= bit;
                boxMask[bb] |= bit;

                if (Search(placedCount + 1)) return true;

                board[rr, cc] = 0;
                rowMask[rr] &= ~bit;
                colMask[cc] &= ~bit;
                boxMask[bb] &= ~bit;
            }

            (empties[placedCount], empties[bestIdx]) = (empties[bestIdx], empties[placedCount]);
            return false;
        }

        return Search(0);
    }

    public static (int BestValue, long VisitedNodes) BranchAndBoundKnapsack(
        ReadOnlySpan<int> weights,
        ReadOnlySpan<int> values,
        int capacity)
    {
        int n = weights.Length;
        var items = new (int W, int V, double Ratio)[n];
        for (int i = 0; i < n; i++)
        {
            items[i] = (weights[i], values[i], weights[i] == 0 ? double.MaxValue : (double)values[i] / weights[i]);
        }
        Array.Sort(items, (a, b) => b.Ratio.CompareTo(a.Ratio));

        int bestValue = 0;
        long visited = 0;

        double UpperBound(int idx, int curWeight, int curValue)
        {
            double bound = curValue;
            int rem = capacity - curWeight;
            for (int i = idx; i < n && rem > 0; i++)
            {
                if (items[i].W <= rem)
                {
                    rem -= items[i].W;
                    bound += items[i].V;
                }
                else
                {
                    bound += items[i].Ratio * rem;
                    break;
                }
            }
            return bound;
        }

        void Dfs(int idx, int curW, int curV)
        {
            visited++;
            if (curV > bestValue) bestValue = curV;
            if (idx == n) return;
            if (UpperBound(idx, curW, curV) <= bestValue) return;

            if (curW + items[idx].W <= capacity)
            {
                Dfs(idx + 1, curW + items[idx].W, curV + items[idx].V);
            }
            if (UpperBound(idx + 1, curW, curV) > bestValue)
            {
                Dfs(idx + 1, curW, curV);
            }
        }

        Dfs(0, 0, 0);
        return (bestValue, visited);
    }
}
