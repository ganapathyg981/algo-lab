def kth_smallest(matrix: list[list[int]], k: int) -> int:  #@1
    n = len(matrix)  #@2
    lo, hi = matrix[0][0], matrix[n - 1][n - 1]  #@3
    while lo < hi:  #@4
        mid = (lo + hi) // 2  #@5
        count = 0  #@6
        r, c = n - 1, 0  #@7
        while r >= 0 and c < n:  #@8
            if matrix[r][c] <= mid:  #@9
                count += r + 1  #@10
                c += 1  #@11
            else:  #@12
                r -= 1  #@13
        if count >= k:  #@16
            hi = mid  #@17
        else:  #@18
            lo = mid + 1  #@19
    return lo  #@21,22

# ---- tests (not shown in the app) ----
import random as _random

assert kth_smallest([[1, 5, 9], [10, 11, 13], [12, 13, 14]], 8) == 13
assert kth_smallest([[1, 3, 5], [6, 7, 12], [11, 14, 14]], 6) == 11
assert kth_smallest([[1, 2], [1, 3]], 2) == 1
assert kth_smallest([[-5]], 1) == -5
_random.seed(9)
for _ in range(200):
    _n = _random.randint(1, 5)
    _g = [[_random.randint(-9, 9) for _ in range(_n)] for _ in range(_n)]
    for _i in range(_n):  # make rows and columns non-decreasing
        for _j in range(_n):
            if _i:
                _g[_i][_j] = max(_g[_i][_j], _g[_i - 1][_j])
            if _j:
                _g[_i][_j] = max(_g[_i][_j], _g[_i][_j - 1])
    _flat = sorted(v for row in _g for v in row)
    _k = _random.randint(1, _n * _n)
    assert kth_smallest(_g, _k) == _flat[_k - 1]
