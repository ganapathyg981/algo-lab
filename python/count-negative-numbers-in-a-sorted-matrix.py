def count_negatives(grid: list[list[int]]) -> int:  #@1
    m, n = len(grid), len(grid[0])  #@2
    r, c, count = m - 1, 0, 0  #@3
    while r >= 0 and c < n:  #@4
        if grid[r][c] < 0:  #@5
            count += n - c  #@6
            r -= 1  #@7
        else:  #@8
            c += 1  #@9
    return count  #@12

# ---- tests (not shown in the app) ----
import random as _random

assert count_negatives([[4, 3, 2, -1], [3, 2, 1, -1], [1, 1, -1, -2], [-1, -1, -2, -3]]) == 8
assert count_negatives([[9, 6, 2, 0, -3], [7, 4, -1, -2, -5], [5, -2, -4, -6, -8]]) == 8
assert count_negatives([[3, 2], [1, 0]]) == 0
assert count_negatives([[-1, -2, -3], [-2, -3, -4]]) == 6
assert count_negatives([[-1]]) == 1
assert count_negatives([[0]]) == 0
_random.seed(4)
for _ in range(200):
    _m, _n = _random.randint(1, 5), _random.randint(1, 5)
    _g = [[-(i + j) + _random.randint(0, 6) for j in range(_n)] for i in range(_m)]
    for _i in range(_m):  # make rows and columns non-increasing
        for _j in range(_n):
            if _i:
                _g[_i][_j] = min(_g[_i][_j], _g[_i - 1][_j])
            if _j:
                _g[_i][_j] = min(_g[_i][_j], _g[_i][_j - 1])
    assert count_negatives(_g) == sum(v < 0 for row in _g for v in row)
