def search_matrix(matrix: list[list[int]], target: int) -> bool:  #@1
    m, n = len(matrix), len(matrix[0])  #@2
    lo, hi = 0, m * n - 1  #@3
    while lo <= hi:  #@4
        mid = (lo + hi) // 2  #@5
        r, c = mid // n, mid % n  #@6
        if matrix[r][c] == target:  #@7
            return True  #@7
        if matrix[r][c] < target:  #@8
            lo = mid + 1  #@8
        else:  #@9
            hi = mid - 1  #@9
    return False  #@11

# ---- tests (not shown in the app) ----
import random

assert search_matrix([[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 16) is True
assert search_matrix([[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 13) is False
assert search_matrix([[2, 4, 6], [8, 9, 12], [15, 17, 21], [25, 28, 40]], 40) is True
assert search_matrix([[5]], 2) is False
assert search_matrix([[5]], 5) is True
for _ in range(300):
    m, n = random.randint(1, 5), random.randint(1, 5)
    flat = sorted(random.sample(range(60), m * n))
    grid = [flat[i * n:(i + 1) * n] for i in range(m)]
    t = random.randint(-1, 60)
    assert search_matrix(grid, t) == (t in flat)
