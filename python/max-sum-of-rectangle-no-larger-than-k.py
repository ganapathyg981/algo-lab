from bisect import bisect_left, insort


def max_sum_submatrix(matrix: list[list[int]], k: int) -> int:  #@1
    m, n = len(matrix), len(matrix[0])  #@2
    best = float("-inf")  #@3
    for left in range(n):  #@4
        row_sum = [0] * m  #@5
        for right in range(left, n):  #@6
            for r in range(m):  #@7
                row_sum[r] += matrix[r][right]  #@8
            seen = [0]  # sorted list of earlier prefix sums  #@10,11
            prefix = 0  #@12
            for s in row_sum:  #@13
                prefix += s  #@14
                # smallest earlier prefix that is >= prefix - k
                idx = bisect_left(seen, prefix - k)  #@15
                if idx < len(seen):  #@16
                    best = max(best, prefix - seen[idx])  #@17
                insort(seen, prefix)  #@19
    return best  #@23

# ---- tests (not shown in the app) ----
import random as _random

assert max_sum_submatrix([[1, 0, 1], [0, -2, 3]], 2) == 2
assert max_sum_submatrix([[5, -4, -3], [-2, 6, 1], [2, -3, 4]], 8) == 8
assert max_sum_submatrix([[2, 2, -1]], 3) == 3
assert max_sum_submatrix([[-2, -1], [-3, -4]], -3) == -3
assert max_sum_submatrix([[7]], 7) == 7


def _brute(g, k):
    m, n = len(g), len(g[0])
    best = float("-inf")
    for r1 in range(m):
        for r2 in range(r1, m):
            for c1 in range(n):
                for c2 in range(c1, n):
                    t = sum(g[r][c] for r in range(r1, r2 + 1) for c in range(c1, c2 + 1))
                    if t <= k:
                        best = max(best, t)
    return best


_random.seed(11)
for _ in range(150):
    _m, _n = _random.randint(1, 4), _random.randint(1, 4)
    _g = [[_random.randint(-6, 6) for _ in range(_n)] for _ in range(_m)]
    _k = _random.randint(min(v for row in _g for v in row), 12)
    assert max_sum_submatrix(_g, _k) == _brute(_g, _k)
